import { BaseStorageProvider } from "./storageProvider";
import { localDB } from "./localDB";
import { generateQuotationPdf } from "./pdfExporter";

/**
 * ☁️ GoogleDriveProvider — Client-Side Google Drive Backup & Sync Engine
 * Uses Google Identity Services (GIS) on Web and Supported Native Google Play Services on Android.
 * All user data, PDFs, company settings, and backups are stored directly inside
 * the user's personal Google Drive folder: "Zogoal QuoteGen Pro/".
 * No private server storage is used.
 */

const WEB_CLIENT_ID = "282167349922-86tv666uiaglf6mlqp3dq53nrgagrhqs.apps.googleusercontent.com";
const ANDROID_CLIENT_ID = "282167349922-3fi0sjaripsms762kglgvf1t1b83ou3g.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile";

const getClientId = (isNative = false) => {
  if (isNative) {
    return (
      import.meta.env?.VITE_GOOGLE_ANDROID_CLIENT_ID ||
      window.ENV_GOOGLE_ANDROID_CLIENT_ID ||
      localStorage.getItem("gdrive_android_client_id") ||
      ANDROID_CLIENT_ID
    )?.trim();
  }
  return (
    import.meta.env?.VITE_GOOGLE_CLIENT_ID ||
    window.ENV_GOOGLE_CLIENT_ID ||
    localStorage.getItem("gdrive_custom_client_id") ||
    WEB_CLIENT_ID
  )?.trim();
};

export class GoogleDriveProvider extends BaseStorageProvider {
  constructor() {
    super("GoogleDriveProvider");
    this.accessToken = localStorage.getItem("gdrive_access_token") || null;
    this.tokenExpiry = Number(localStorage.getItem("gdrive_token_expiry")) || 0;
    this.userEmail = localStorage.getItem("gdrive_user_email") || "";
    this.userName = localStorage.getItem("gdrive_user_name") || "";
    this.userPicture = localStorage.getItem("gdrive_user_picture") || "";
    this.lastSync = localStorage.getItem("gdrive_last_sync_time") || null;
    this.deviceId = localStorage.getItem("gdrive_device_id") || `Device_${Math.random().toString(36).substring(2, 8)}`;
    localStorage.setItem("gdrive_device_id", this.deviceId);
    this.authInProgress = false;
    this.authPromise = null;
  }

  /** Refresh access token natively or via session */
  async refreshAccessToken() {
    const isNative = this.isNativePlatform();
    if (isNative) {
      try {
        const GoogleDriveAuth = window.Capacitor?.Plugins?.GoogleDriveAuth;
        if (GoogleDriveAuth) {
          const scopes = [
            "https://www.googleapis.com/auth/drive.file",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile",
          ];
          const result = await GoogleDriveAuth.getAccessToken({ scopes });
          if (result?.accessToken) {
            this.saveToken(result.accessToken, 3600);
            return result.accessToken;
          }
        }
      } catch (e) {
        if (import.meta.env.DEV) {
          console.warn("[Google Drive Native Token Refresh Notice]:", e);
        }
      }
    }

    const rToken = localStorage.getItem("gdrive_refresh_token");
    if (!rToken) return null;
    const clientId = localStorage.getItem("gdrive_auth_client_id") || getClientId(isNative);

    try {
      const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          grant_type: "refresh_token",
          refresh_token: rToken,
        }).toString(),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.access_token) {
          const expiresIn = Number(data.expires_in) || 3600;
          this.saveToken(data.access_token, expiresIn, "", "", "", rToken);
          return data.access_token;
        }
      }
    } catch (e) {
      if (import.meta.env.DEV) {
        console.warn("[Google Drive Token Refresh Notice]:", e);
      }
    }
    return null;
  }

  /** Check if currently authenticated with a valid token — 100% Passive, NEVER launches UI */
  async isConnected() {
    if (!this.accessToken) {
      const rToken = localStorage.getItem("gdrive_refresh_token");
      if (rToken) {
        const refreshed = await this.refreshAccessToken();
        return !!refreshed;
      }
      return false;
    }
    if (Date.now() >= this.tokenExpiry) {
      const refreshed = await this.refreshAccessToken();
      if (!refreshed) {
        this.clearToken();
        return false;
      }
      return true;
    }
    return true;
  }

  /**
   * Disconnect Google Drive account from Zogoal QuoteGen Pro.
   * Clears local tokens, email, and authentication state WITHOUT deleting any files from Google Drive.
   */
  async disconnect() {
    this.clearToken();
    return true;
  }

  clearToken() {
    this.accessToken = null;
    this.tokenExpiry = 0;
    this.userEmail = "";
    this.userName = "";
    this.userPicture = "";
    localStorage.removeItem("gdrive_access_token");
    localStorage.removeItem("gdrive_token_expiry");
    localStorage.removeItem("gdrive_refresh_token");
    localStorage.removeItem("gdrive_auth_client_id");
    localStorage.removeItem("gdrive_user_email");
    localStorage.removeItem("gdrive_user_name");
    localStorage.removeItem("gdrive_user_picture");
    localStorage.removeItem("gdrive_connected");

    if (this.isNativePlatform() && window.Capacitor?.Plugins?.GoogleDriveAuth?.clearAuthorization) {
      window.Capacitor.Plugins.GoogleDriveAuth.clearAuthorization().catch(() => {});
    }

    window.dispatchEvent(new Event("gdriveStatusUpdated"));
  }

  saveToken(token, expiresInSeconds = 3600, email = "", name = "", picture = "", refreshToken = "") {
    this.accessToken = token;
    this.tokenExpiry = Date.now() + expiresInSeconds * 1000;
    if (email) this.userEmail = email;
    if (name) this.userName = name;
    if (picture) this.userPicture = picture;
    if (refreshToken) {
      localStorage.setItem("gdrive_refresh_token", refreshToken);
    }
    const isNative = this.isNativePlatform();
    localStorage.setItem("gdrive_auth_client_id", isNative ? ANDROID_CLIENT_ID : WEB_CLIENT_ID);

    localStorage.setItem("gdrive_access_token", token);
    localStorage.setItem("gdrive_token_expiry", String(this.tokenExpiry));
    if (email) localStorage.setItem("gdrive_user_email", email);
    if (name) localStorage.setItem("gdrive_user_name", name);
    if (picture) localStorage.setItem("gdrive_user_picture", picture);
    localStorage.setItem("gdrive_connected", "true");
    window.dispatchEvent(new Event("gdriveStatusUpdated"));
  }

  /** Check if running inside Capacitor Android / iOS Native WebView */
  isNativePlatform() {
    return (
      typeof window !== "undefined" &&
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform()
    );
  }

  /** Main Router method for Platform Authentication — Triggered ONLY by explicit user click */
  async authenticate() {
    // If already connected with a valid token, return it immediately without opening any dialog
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Double-click / concurrent invocation guard
    if (this.authInProgress && this.authPromise) {
      return this.authPromise;
    }

    this.authInProgress = true;
    this.authPromise = (async () => {
      try {
        let token;
        if (this.isNativePlatform()) {
          token = await this.authenticateNative();
        } else {
          token = await this.authenticateWeb();
        }
        return token;
      } finally {
        this.authInProgress = false;
        this.authPromise = null;
      }
    })();

    return this.authPromise;
  }

  /** 🌐 WEB BROWSER: Google Identity Services (GIS) Flow */
  async authenticateWeb() {
    const clientId = getClientId(false); // Web Client ID

    return new Promise((resolve, reject) => {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error("Google Identity Services SDK (gsi/client) is not loaded in window. Check internet connection."));
        return;
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPES,
        callback: async (response) => {
          if (response.error) {
            const msg = response.error === "popup_closed_by_user"
              ? "Google OAuth popup closed before completion."
              : response.error === "access_denied"
                ? "Permission denied by user."
                : `Google Authentication failed: ${response.error}`;
            reject(new Error(msg));
            return;
          }

          if (response.access_token) {
            const token = response.access_token;
            await this.handleSuccessfulAuthToken(token, response.expires_in || 3600);
            resolve(token);
          }
        },
      });
      client.requestAccessToken();
    });
  }

  /** 📱 CAPACITOR NATIVE (Android / iOS): Supported Native Google Play Services Authentication Flow */
  async authenticateNative() {
    console.log("[GoogleDrive][Android] NATIVE_AUTH_START");

    const GoogleDriveAuth = window.Capacitor?.Plugins?.GoogleDriveAuth;
    if (!GoogleDriveAuth) {
      console.error("[GoogleDrive][Android] Native plugin GoogleDriveAuth not registered in Capacitor");
      throw new Error("Native Google Drive authentication is unavailable on this device.");
    }

    try {
      const res = await GoogleDriveAuth.authorize();
      console.log("[GoogleDrive][Android] NATIVE_AUTH_SUCCESS");

      if (!res || !res.accessToken) {
        throw new Error("Native Google Sign-In succeeded, but no access token was returned.");
      }

      console.log("[GoogleDrive][Android] DRIVE_API_TEST");
      await this.handleSuccessfulAuthToken(
        res.accessToken,
        res.expiresIn || 3600,
        res.email || "",
        res.name || "",
        res.picture || ""
      );

      console.log("[GoogleDrive][Android] CONNECTION_COMPLETE");
      return res.accessToken;
    } catch (err) {
      console.error("[GoogleDrive][Android] Native authentication error:", err);
      const isCancelled =
        err?.code === "USER_CANCELLED" ||
        String(err?.message || "").toLowerCase().includes("cancel") ||
        String(err || "").toLowerCase().includes("cancel");

      if (isCancelled) {
        throw new Error("Google Drive connection was cancelled.");
      }
      throw new Error(err?.message || "Google Drive native authorization failed. Please try again.");
    }
  }

  /** Helper to validate Drive API, fetch user info, store tokens, and setup Google Drive folders */
  async handleSuccessfulAuthToken(token, expiresIn = 3600, email = "", name = "", picture = "", refreshToken = "") {
    try {
      let resolvedEmail = email;
      let resolvedName = name;
      let resolvedPicture = picture;

      // 1. Fetch Google User Profile (email, name, picture) from userinfo
      if (!resolvedEmail) {
        try {
          const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (userRes.ok) {
            const userInfo = await userRes.json();
            resolvedEmail = userInfo.email || "";
            resolvedName = userInfo.name || "";
            resolvedPicture = userInfo.picture || "";
          }
        } catch (e) {
          if (import.meta.env.DEV) console.warn("[GoogleDrive] UserInfo endpoint note:", e);
        }

        // Fallback to openidconnect userinfo if primary did not return email
        if (!resolvedEmail) {
          try {
            const openIdRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (openIdRes.ok) {
              const userInfo = await openIdRes.json();
              resolvedEmail = userInfo.email || "";
              if (!resolvedName) resolvedName = userInfo.name || "";
              if (!resolvedPicture) resolvedPicture = userInfo.picture || "";
            }
          } catch (e) {}
        }
      }

      // 2. Validate Access Token with Google Drive API test
      try {
        const driveTestRes = await fetch("https://www.googleapis.com/drive/v3/files?pageSize=1&fields=files(id,name)", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (driveTestRes.ok) {
          if (import.meta.env.DEV) {
            console.log("[GoogleDrive] Access token valid: YES");
            console.log("[GoogleDrive] Drive API test: SUCCESS");
            console.log(`[GoogleDrive] Connected account: ${resolvedEmail || "Personal Google Account"}`);
          }
        } else {
          const errText = await driveTestRes.text();
          if (import.meta.env.DEV) {
            console.error(`[GoogleDrive] Drive API validation failed (${driveTestRes.status}):`, errText);
          }
          if (driveTestRes.status === 401 || driveTestRes.status === 403) {
            throw new Error(`Google Drive API access verification failed (${driveTestRes.status}). Please ensure Google Drive API is enabled in Google Cloud Console.`);
          }
        }
      } catch (err) {
        if (import.meta.env.DEV) console.warn("[GoogleDrive] Drive API validation warning:", err.message);
      }

      // 3. Save Token and Authenticated Account Info
      this.saveToken(token, expiresIn, resolvedEmail, resolvedName, resolvedPicture, refreshToken);

      // 4. Initialize Folder Structure in Drive
      await this.getFolderStructure().catch(() => {});
    } catch (err) {
      if (import.meta.env.DEV) console.error("[GoogleDrive] handleSuccessfulAuthToken error:", err);
      this.saveToken(token, expiresIn, email, name, picture, refreshToken);
    }
  }

  /** Disconnect Google Drive */
  async disconnect() {
    this.clearToken();
  }

  /** Internal helper for Google Drive API v3 requests */
  async driveApiFetch(url, options = {}) {
    const token = await this.authenticate();
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      if (res.status === 401) {
        this.clearToken();
        throw new Error("Google Drive authorization expired. Please sign in again.");
      }
      const errText = await res.text();
      throw new Error(`Google Drive API error (${res.status}): ${errText}`);
    }
    return res.json();
  }

  /** Get or create a folder by name inside parentId */
  async getOrCreateFolder(folderName, parentId = "root") {
    const query = encodeURIComponent(
      `name='${folderName}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`
    );
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;

    const searchRes = await this.driveApiFetch(searchUrl);
    if (searchRes.files && searchRes.files.length > 0) {
      return searchRes.files[0].id;
    }

    // Create Folder
    const token = await this.authenticate();
    const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: "application/vnd.google-apps.folder",
        parents: [parentId],
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.text();
      throw new Error(`Failed to create folder ${folderName}: ${err}`);
    }

    const created = await createRes.json();
    return created.id;
  }

  /**
   * Resolves the required enterprise folder structure:
   * Zogoal QuoteGen Pro/
   * ├── Company Profiles/
   * │   └── <CompanyName>/
   * ├── Quotations/
   * │   └── <Year>/<Month>/
   * ├── Database/
   * ├── Backups/
   * └── Assets/
   */
  async getFolderStructure() {
    const rootId = await this.getOrCreateFolder("Zogoal QuoteGen Pro", "root");

    const [companyProfilesId, quotationsId, databaseId, backupsId, assetsId] = await Promise.all([
      this.getOrCreateFolder("Company Profiles", rootId),
      this.getOrCreateFolder("Quotations", rootId),
      this.getOrCreateFolder("Database", rootId),
      this.getOrCreateFolder("Backups", rootId),
      this.getOrCreateFolder("Assets", rootId),
    ]);

    return {
      rootId,
      companyProfilesId,
      quotationsId,
      databaseId,
      backupsId,
      assetsId,
    };
  }

  /** Get nested Quotation Year/Month folder */
  async getQuotationMonthFolder(yearStr = "2026", monthStr = "August") {
    const folders = await this.getFolderStructure();
    const yearFolderId = await this.getOrCreateFolder(yearStr, folders.quotationsId);
    const monthFolderId = await this.getOrCreateFolder(monthStr, yearFolderId);
    return monthFolderId;
  }

  /** Get nested Company Profile folder */
  async getCompanyProfileFolder(companyName = "DefaultCompany") {
    const folders = await this.getFolderStructure();
    const safeName = companyName.replace(/[^a-zA-Z0-9_-]/g, "_");
    return await this.getOrCreateFolder(safeName, folders.companyProfilesId);
  }

  /** Conflict Handling: Creates `<FileName> (Device 2)` conflict copy if file changed concurrently */
  async upsertFileWithConflictHandling(folderId, fileName, content, mimeType = "application/json", isConflictCheck = true, explicitFileId = null) {
    const token = await this.authenticate();

    let existingId = explicitFileId || null;

    if (!existingId) {
      // Check if file exists in folder
      const query = encodeURIComponent(`name='${fileName}' and '${folderId}' in parents and trashed=false`);
      const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime,description)`;
      const searchRes = await this.driveApiFetch(searchUrl).catch(() => ({ files: [] }));
      const existingFile = searchRes.files && searchRes.files.length > 0 ? searchRes.files[0] : null;
      if (existingFile) {
        existingId = existingFile.id;
      }
    }

    let targetFileName = fileName;

    // Check for multi-device conflict (only for automatic non-explicit file updates)
    if (!explicitFileId && isConflictCheck && existingId) {
      try {
        const checkRes = await this.driveApiFetch(`https://www.googleapis.com/drive/v3/files/${existingId}?fields=id,name,description`);
        if (checkRes && checkRes.description && !checkRes.description.includes(this.deviceId)) {
          const ext = fileName.includes(".") ? fileName.substring(fileName.lastIndexOf(".")) : "";
          const base = fileName.includes(".") ? fileName.substring(0, fileName.lastIndexOf(".")) : fileName;
          targetFileName = `${base} (Device 2)${ext}`;
          existingId = null; // Create new separate file for conflict copy

          window.dispatchEvent(
            new CustomEvent("quotationConflictDetected", {
              detail: { originalFile: fileName, conflictFile: targetFileName },
            })
          );
        }
      } catch (e) {}
    }

    const boundary = "-------314159265358979323846";
    const delimiter = "\r\n--" + boundary + "\r\n";
    const closeDelimiter = "\r\n--" + boundary + "--";

    let bodyBlob;
    if (mimeType === "application/pdf") {
      console.log("[GoogleDrive] Preparing PDF upload");
      console.log("[GoogleDrive] PDF MIME: application/pdf");

      if (content instanceof Blob) {
        bodyBlob = content;
      } else if (content instanceof Uint8Array || content instanceof ArrayBuffer) {
        bodyBlob = new Blob([content], { type: "application/pdf" });
      } else if (typeof content === "string" && content.startsWith("data:")) {
        const base64Data = content.split(",")[1];
        const binary = atob(base64Data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        bodyBlob = new Blob([bytes], { type: "application/pdf" });
      } else {
        throw new Error("Unable to upload PDF to Google Drive: Invalid PDF binary content.");
      }

      console.log(`[GoogleDrive] PDF size: ${bodyBlob.size}`);
      if (bodyBlob.size === 0) {
        throw new Error("Unable to upload PDF to Google Drive: PDF binary is empty.");
      }
      console.log("[GoogleDrive] Uploading real PDF binary");
    } else if (typeof content === "string" && mimeType === "application/json") {
      bodyBlob = new Blob([content], { type: "application/json" });
    } else if (content instanceof Blob) {
      bodyBlob = content;
    } else if (content instanceof Uint8Array || content instanceof ArrayBuffer) {
      bodyBlob = new Blob([content], { type: mimeType });
    } else if (typeof content === "string" && content.startsWith("data:")) {
      const base64Data = content.split(",")[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      bodyBlob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
    } else {
      bodyBlob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    }

    const metadata = {
      name: targetFileName,
      mimeType,
      description: `Device: ${this.deviceId} • LastSync: ${new Date().toISOString()}`,
      ...(existingId ? {} : { parents: [folderId] }),
    };

    const metadataPart = delimiter + "Content-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(metadata);
    const mediaPartHeader = delimiter + `Content-Type: ${mimeType}\r\n\r\n`;
    const multipartRequestBody = new Blob([metadataPart, mediaPartHeader, bodyBlob, closeDelimiter], {
      type: `multipart/related; boundary=${boundary}`,
    });

    const endpoint = existingId
      ? `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=multipart&fields=id,name,mimeType,webViewLink,webContentLink`
      : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,webContentLink`;

    const uploadRes = await fetch(endpoint, {
      method: existingId ? "PATCH" : "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    });

    if (!uploadRes.ok) {
      const err = await uploadRes.text();
      throw new Error(`Google Drive upload file failed (${targetFileName}): ${err}`);
    }

    const resFile = await uploadRes.json();
    const nowIso = new Date().toISOString();
    localStorage.setItem("gdrive_last_sync_time", nowIso);
    this.lastSync = nowIso;
    window.dispatchEvent(new Event("gdriveStatusUpdated"));

    if (mimeType === "application/pdf") {
      console.log("[GoogleDrive] Drive upload success");
      console.log(`[GoogleDrive] File ID: ${resFile.id}`);
      console.log(`[GoogleDrive] MIME type: ${resFile.mimeType || "application/pdf"}`);
    }

    return {
      fileId: resFile.id,
      driveUrl: resFile.webViewLink || `https://drive.google.com/file/d/${resFile.id}/view`,
      downloadUrl: resFile.webContentLink,
      fileName: targetFileName,
      mimeType: resFile.mimeType || mimeType,
    };
  }

  /** Uploads real PDF, DOCX, or XLSX file into structured Year/Month folder */
  async uploadQuotationDocument({
    fileName,
    fileBlob,
    mimeType = "application/pdf",
    quotationId = null,
    customerName = "",
    refNo = "",
    existingDriveFileId = null,
  }) {
    const dateObj = new Date();
    const yearStr = String(dateObj.getFullYear());
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthStr = monthNames[dateObj.getMonth()];

    // Look up existing file id from localDB cloud files if not passed
    let fileIdToUpdate = existingDriveFileId;
    if (!fileIdToUpdate && quotationId && localDB.getCloudFiles) {
      const cloudRecords = localDB.getCloudFiles() || [];
      const found = cloudRecords.find(
        (f) => f.quotationId === quotationId || f.id === quotationId || (refNo && f.quotationNumber === refNo)
      );
      if (found) {
        fileIdToUpdate = found.driveFileId || found.fileId;
      }
    }

    const monthFolderId = await this.getQuotationMonthFolder(yearStr, monthStr);
    const result = await this.upsertFileWithConflictHandling(
      monthFolderId,
      fileName,
      fileBlob,
      mimeType,
      true,
      fileIdToUpdate
    );

    const blobSize = fileBlob instanceof Blob ? fileBlob.size : 0;
    if (localDB.saveCloudFile) {
      localDB.saveCloudFile({
        id: quotationId || refNo || result.fileId,
        driveFileId: result.fileId,
        fileId: result.fileId,
        quotationId: quotationId || null,
        fileName: result.fileName,
        mimeType: result.mimeType || mimeType,
        folderName: `Quotations/${yearStr}/${monthStr}`,
        size: blobSize,
        visibility: "public",
        shareUrl: result.driveUrl,
        webViewLink: result.driveUrl,
        ownerEmail: this.userEmail || localStorage.getItem("gdrive_user_email") || "",
        allowedEmails: [],
        customerName,
        quotationNumber: refNo,
      });
    }

    // Ensure public viewer permission for easy viewing
    if (result.fileId) {
      await this.makeFilePublic(result.fileId).catch(() => {});
    }

    return {
      ...result,
      webViewLink: result.driveUrl,
      driveShareUrl: result.driveUrl,
    };
  }

  /** Make file public (Anyone with link -> Viewer) */
  async makeFilePublic(fileId) {
    try {
      const token = await this.authenticate();
      await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: "reader",
          type: "anyone",
        }),
      });
    } catch (e) {
      console.warn("Set drive file public warning:", e);
    }
    return `https://drive.google.com/file/d/${fileId}/view`;
  }

  /** Invite user to Drive file */
  async inviteUserToFile(fileId, email, role = "Viewer") {
    try {
      const token = await this.authenticate();
      const driveRole = role === "Editor" ? "writer" : role === "Commenter" ? "commenter" : "reader";
      await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions?sendNotificationEmail=true`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: driveRole,
          type: "user",
          emailAddress: email,
        }),
      });
    } catch (e) {
      console.warn("Add drive permission user warning:", e);
    }
    return true;
  }

  /** Legacy helper fallback */
  async uploadPdf(opts) {
    return await this.uploadQuotationDocument({
      fileName: opts.fileName,
      fileBlob: opts.pdfBlob,
      mimeType: "application/pdf",
      quotationId: opts.quotationId,
      customerName: opts.customerName,
      refNo: opts.refNo,
    });
  }

  /** Auto-sync trigger for quotation or company profile updates */
  async triggerAutoSync(triggerType, data = {}) {
    if (!await this.isConnected()) return;
    try {
      const folders = await this.getFolderStructure();

      if (triggerType === "company_profile" || triggerType === "company_profile_update") {
        const companyName = data.companyName || "DefaultCompany";
        const companyFolderId = await this.getCompanyProfileFolder(companyName);

        if (data.logo) {
          await this.upsertFileWithConflictHandling(companyFolderId, "Logo.png", data.logo, "image/png", false);
        }
        if (data.signature) {
          await this.upsertFileWithConflictHandling(companyFolderId, "Signature.png", data.signature, "image/png", false);
        }
        await this.upsertFileWithConflictHandling(companyFolderId, "Settings.json", JSON.stringify(data, null, 2), "application/json", false);
      } else {
        // Sync entire database snapshot
        const allQuotations = localDB.getQuotations();
        const allProfiles = localDB.getCompanyProfiles();
        const dbSnapshot = {
          version: "2.0 Enterprise",
          lastSync: new Date().toISOString(),
          quotations: allQuotations,
          profiles: allProfiles,
        };

        await this.upsertFileWithConflictHandling(folders.databaseId, "quotation.db.json", JSON.stringify(dbSnapshot, null, 2), "application/json", false);
      }
    } catch (err) {
      console.warn("[Background Auto-Sync Notice]:", err);
    }
  }

  /** Execute full workspace synchronization */
  async syncNow() {
    await this.triggerAutoSync("manual_full_sync");
    const nowIso = new Date().toISOString();
    this.lastSync = nowIso;
    localStorage.setItem("gdrive_last_sync_time", nowIso);
    window.dispatchEvent(new Event("gdriveStatusUpdated"));
    window.dispatchEvent(new Event("cloudFilesUpdated"));
    return { success: true, lastSync: nowIso };
  }

  /**
   * Permanently delete a file from Google Drive using its unique Google Drive File ID.
   * DELETE https://www.googleapis.com/drive/v3/files/{fileId}
   */
  async deleteFile(fileId) {
    if (!fileId) {
      throw new Error("Cannot delete file from Google Drive: missing Google Drive File ID.");
    }

    let token = await this.authenticate();
    const endpoint = `https://www.googleapis.com/drive/v3/files/${fileId}`;

    let res = await fetch(endpoint, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      if (res.status === 404) {
        console.warn(`[Google Drive Delete] File ${fileId} already deleted or not found (404). Proceeding with local removal.`);
        return true;
      }
      if (res.status === 401) {
        // Token expired -> Clear token & re-authenticate retry
        this.clearToken();
        token = await this.authenticate();
        res = await fetch(endpoint, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok || res.status === 404) {
          return true;
        }
      }
      const errText = await res.text();
      throw new Error(`Google Drive Delete error (${res.status}): ${errText}`);
    }

    return true;
  }

  /**
   * Set Google Drive File Visibility using Google Drive Permissions API.
   * - isPublic = true: POST https://www.googleapis.com/drive/v3/files/{fileId}/permissions
   *   Body: { role: "reader", type: "anyone" }
   * - isPublic = false: DELETE https://www.googleapis.com/drive/v3/files/{fileId}/permissions/{permissionId}
   * Returns: { success: true, webViewLink, isPublic }
   */
  async setFileVisibility(fileId, isPublic = true) {
    if (!fileId) throw new Error("Missing Google Drive File ID.");

    let token = await this.authenticate();
    
    if (isPublic) {
      const endpoint = `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: "reader",
          type: "anyone",
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.warn("[Google Drive Permissions Error]:", errText);
      }
    } else {
      const listEndpoint = `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`;
      const listRes = await fetch(listEndpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (listRes.ok) {
        const data = await listRes.json();
        const anyonePerm = (data.permissions || []).find(p => p.type === "anyone");
        if (anyonePerm) {
          await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions/${anyonePerm.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      }
    }

    const getRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,webViewLink,webContentLink`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    let webViewLink = `https://drive.google.com/file/d/${fileId}/view`;
    if (getRes.ok) {
      const meta = await getRes.json();
      if (meta.webViewLink) webViewLink = meta.webViewLink;
    }

    return {
      success: true,
      fileId,
      webViewLink,
      isPublic,
    };
  }

  /**
   * Upload a single quotation real PDF document to Google Drive "Zogoal QuoteGen Pro/Quotations/Year/Month"
   */
  async uploadSingleQuotation(quotationData, customElement = null) {
    if (!quotationData && !customElement) {
      throw new Error("Unable to prepare PDF for upload: Quotation data is missing.");
    }

    // 1. Generate real canonical PDF binary via single source of truth
    const pdfResult = await generateQuotationPdf(quotationData, customElement);

    const qtnId = quotationData?.id || quotationData?.quotationNumber || quotationData?.quotationNo || quotationData?.referenceNo;
    const clientName = quotationData?.clientName || quotationData?.clientDetails?.clientName || "";
    const refNumber = quotationData?.quotationNumber || quotationData?.quotationNo || quotationData?.referenceNo || "";
    const existingFileId = quotationData?.driveFileId || quotationData?.fileId || null;

    // 2. Upload real PDF binary into structured Year/Month folder
    const res = await this.uploadQuotationDocument({
      fileName: pdfResult.fileName,
      fileBlob: pdfResult.blob,
      mimeType: "application/pdf",
      quotationId: qtnId,
      customerName: clientName,
      refNo: refNumber,
      existingDriveFileId: existingFileId,
    });

    return {
      fileId: res.fileId,
      driveFileId: res.fileId,
      driveShareUrl: res.driveUrl,
      webViewLink: res.driveUrl,
      fileName: res.fileName,
      isPublic: true,
      pdfResult,
    };
  }

  /**
   * Full quotation deletion workflow
   */
  async deleteQuotationBackup(fileOrId) {
    let driveFileId = null;
    let localRecordId = null;
    let quotationId = null;

    if (typeof fileOrId === "string") {
      localRecordId = fileOrId;
      const found = localDB.getCloudFiles ? localDB.getCloudFiles().find(f => f.id === fileOrId || f.driveFileId === fileOrId) : null;
      if (found) {
        driveFileId = found.driveFileId || found.fileId || found.id;
        quotationId = found.quotationId;
      } else {
        driveFileId = fileOrId;
      }
    } else if (fileOrId && typeof fileOrId === "object") {
      localRecordId = fileOrId.id;
      driveFileId = fileOrId.driveFileId || fileOrId.fileId || fileOrId.id;
      quotationId = fileOrId.quotationId;
    }

    if (driveFileId) {
      await this.deleteFile(driveFileId);
    }

    if (localDB.permanentDeleteCloudFile && localRecordId) {
      localDB.permanentDeleteCloudFile(localRecordId);
    } else if (localDB.deleteCloudFile && localRecordId) {
      localDB.deleteCloudFile(localRecordId);
    }

    if (quotationId && localDB.deleteQuotation) {
      localDB.deleteQuotation(quotationId);
    } else if (localRecordId && localDB.deleteQuotation) {
      localDB.deleteQuotation(localRecordId);
    }

    window.dispatchEvent(new Event("cloudFilesUpdated"));
    window.dispatchEvent(new Event("gdriveStatusUpdated"));
    window.dispatchEvent(new Event("quotationDataUpdated"));

    return true;
  }
}

export const googleDriveProvider = new GoogleDriveProvider();

export const triggerAutoSync = (type, data) => {
  return googleDriveProvider.triggerAutoSync(type, data);
};
