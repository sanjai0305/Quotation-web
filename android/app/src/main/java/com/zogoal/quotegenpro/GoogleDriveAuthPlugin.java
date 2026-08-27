package com.zogoal.quotegenpro;

import android.accounts.Account;
import android.app.Activity;
import android.content.Intent;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.GoogleAuthUtil;
import com.google.android.gms.auth.UserRecoverableAuthException;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.Scope;
import com.google.android.gms.tasks.Task;

import java.util.concurrent.Executors;

@CapacitorPlugin(name = "GoogleDriveAuth")
public class GoogleDriveAuthPlugin extends Plugin {

    private static final String TAG = "GoogleDriveAuth";
    private static final String SCOPE_DRIVE = "https://www.googleapis.com/auth/drive.file";
    private static final String SCOPE_EMAIL = "https://www.googleapis.com/auth/userinfo.email";
    private static final String SCOPE_PROFILE = "https://www.googleapis.com/auth/userinfo.profile";

    private GoogleSignInClient getGoogleSignInClient() {
        GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestEmail()
                .requestProfile()
                .requestScopes(new Scope(SCOPE_DRIVE))
                .build();
        return GoogleSignIn.getClient(getActivity(), gso);
    }

    @PluginMethod
    public void authorize(PluginCall call) {
        Log.d(TAG, "[GoogleDriveAuth] Android authorization flow requested");
        try {
            GoogleSignInClient client = getGoogleSignInClient();
            client.signOut().addOnCompleteListener(getActivity(), task -> {
                Intent signInIntent = client.getSignInIntent();
                startActivityForResult(call, signInIntent, "handleSignInResult");
            });
        } catch (Exception e) {
            Log.e(TAG, "[GoogleDriveAuth] Error initiating Google Sign In: " + e.getMessage(), e);
            call.reject("Failed to initiate Google Sign In: " + e.getMessage());
        }
    }

    @ActivityCallback
    private void handleSignInResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;

        if (result.getResultCode() == Activity.RESULT_OK) {
            Intent data = result.getData();
            Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
            try {
                GoogleSignInAccount account = task.getResult(ApiException.class);
                if (account == null) {
                    call.reject("Google Sign In succeeded but account details were null.");
                    return;
                }

                String email = account.getEmail();
                String displayName = account.getDisplayName();
                String photoUrl = account.getPhotoUrl() != null ? account.getPhotoUrl().toString() : "";
                Log.d(TAG, "[GoogleDriveAuth] Google Sign-In succeeded for account: " + email);

                fetchOAuthTokenInBackground(call, account.getAccount(), email, displayName, photoUrl);

            } catch (ApiException e) {
                Log.e(TAG, "[GoogleDriveAuth] Google Sign-In ApiException: statusCode=" + e.getStatusCode() + ", message=" + e.getMessage());
                if (e.getStatusCode() == 12501) { // SIGN_IN_CANCELLED
                    call.reject("Google Sign In was cancelled by user.", "USER_CANCELLED");
                } else {
                    call.reject("Google Sign In failed (Status " + e.getStatusCode() + "): " + e.getLocalizedMessage(), String.valueOf(e.getStatusCode()));
                }
            } catch (Exception e) {
                Log.e(TAG, "[GoogleDriveAuth] Google Sign-In unexpected error: " + e.getMessage(), e);
                call.reject("Google Sign In failed: " + e.getMessage());
            }
        } else if (result.getResultCode() == Activity.RESULT_CANCELED) {
            Log.d(TAG, "[GoogleDriveAuth] Google Sign-In cancelled by user");
            call.reject("Google Sign In was cancelled by user.", "USER_CANCELLED");
        } else {
            Log.e(TAG, "[GoogleDriveAuth] Google Sign-In failed with resultCode: " + result.getResultCode());
            call.reject("Google Sign In failed with result code: " + result.getResultCode(), "AUTH_FAILED");
        }
    }

    private void fetchOAuthTokenInBackground(PluginCall call, Account androidAccount, String email, String displayName, String photoUrl) {
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                String scopeString = "oauth2:" + SCOPE_DRIVE + " " + SCOPE_EMAIL + " " + SCOPE_PROFILE;
                Account targetAccount = androidAccount != null ? androidAccount : new Account(email, "com.google");

                String token = GoogleAuthUtil.getToken(getContext(), targetAccount, scopeString);

                Log.d(TAG, "[GoogleDriveAuth] Access token received: YES");
                JSObject ret = new JSObject();
                ret.put("accessToken", token);
                ret.put("email", email);
                ret.put("name", displayName != null ? displayName : "");
                ret.put("picture", photoUrl != null ? photoUrl : "");
                ret.put("expiresIn", 3600);
                call.resolve(ret);

            } catch (UserRecoverableAuthException userRecoverable) {
                Log.w(TAG, "[GoogleDriveAuth] User consent required for Drive scopes, launching consent intent");
                Intent consentIntent = userRecoverable.getIntent();
                call.getData().put("pendingEmail", email);
                call.getData().put("pendingName", displayName);
                call.getData().put("pendingPhoto", photoUrl);
                startActivityForResult(call, consentIntent, "handleConsentResult");

            } catch (Exception e) {
                Log.e(TAG, "[GoogleDriveAuth] Failed to obtain OAuth token via GoogleAuthUtil: " + e.getMessage(), e);
                call.reject("Failed to obtain Google Drive authorization token: " + e.getMessage());
            }
        });
    }

    @ActivityCallback
    private void handleConsentResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;

        if (result.getResultCode() == Activity.RESULT_OK) {
            String email = call.getString("pendingEmail", "");
            String displayName = call.getString("pendingName", "");
            String photoUrl = call.getString("pendingPhoto", "");

            Account account = new Account(email, "com.google");
            fetchOAuthTokenInBackground(call, account, email, displayName, photoUrl);
        } else {
            Log.d(TAG, "[GoogleDriveAuth] Drive consent was not granted by user");
            call.reject("Google Drive permission was not granted.", "USER_CANCELLED");
        }
    }

    @PluginMethod
    public void getAccessToken(PluginCall call) {
        GoogleSignInAccount account = GoogleSignIn.getLastSignedInAccount(getContext());
        if (account == null) {
            JSObject ret = new JSObject();
            ret.put("accessToken", null);
            ret.put("needsResolution", true);
            call.resolve(ret);
            return;
        }

        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                String scopeString = "oauth2:" + SCOPE_DRIVE + " " + SCOPE_EMAIL + " " + SCOPE_PROFILE;
                Account targetAccount = account.getAccount() != null ? account.getAccount() : new Account(account.getEmail(), "com.google");
                String token = GoogleAuthUtil.getToken(getContext(), targetAccount, scopeString);

                JSObject ret = new JSObject();
                ret.put("accessToken", token);
                ret.put("email", account.getEmail());
                ret.put("needsResolution", false);
                call.resolve(ret);
            } catch (Exception e) {
                JSObject ret = new JSObject();
                ret.put("accessToken", null);
                ret.put("needsResolution", true);
                call.resolve(ret);
            }
        });
    }

    @PluginMethod
    public void clearAuthorization(PluginCall call) {
        try {
            GoogleSignInClient client = getGoogleSignInClient();
            client.signOut().addOnCompleteListener(getActivity(), task -> {
                JSObject ret = new JSObject();
                ret.put("success", true);
                call.resolve(ret);
            });
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        }
    }
}
