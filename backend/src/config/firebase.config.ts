import { initializeApp, cert, getApps, App } from 'firebase-admin/app';

const serviceAccount = {
  type: "service_account",
  project_id: "mczen-1b854",
  private_key_id: "a4d7498c60584bdaf6ea54eee9d5b3c5984c7636",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEugIBADANBgkqhkiG9w0BAQEFAASCBKQwggSgAgEAAoIBAQDImHfyDp+CSTPS\n3jwb0KYxJX8Ly6Ldy12SuB78O/fawmAbYvAC9L4t6l1a8zEYpxPgCoiHEMqlNEFK\n1LaPqGqSF9Y0mU/Qej1QSo1ypurrmA8i9IsLUGbRFeSzTb2YFSxA29uEUt6QHCkt\n3iM7i0tANAYY7TIAugWz4+Df+RsZUwDyqKzXNCRk7I/VVNwhiT6HerebQCjkAppt\nlYmewE14KOPCEYUWt/uD8CbqMqbFnSXTZzHzSANqaEaKSQHmFS/aHF34ZL2+QfvV\naV+kK5C9oRXPXx3BFjTeIh8T9v6dqOzhXkb+g016fsBsrO6o1kx/nUo80tdjP61D\nq+PngXHJAgMBAAECggEAAQC3H8oILNrwFAKppwNx4z7CXfUahzSSLw610/G6TVkJ\nqTVjSQZ/cWQRq6fZ09tY93aiBFfWhYEnfuflkj4Hq1uMZfaqvhpwVkeLIbq5I6ye\nzcBOdiPkobCz9BwEQb+AWUIoHKcb5vlHEOxCfZSWj5d6/NKpvHRxnRq7Z+87PhMI\ngBTUat8qlHy82+ikSjjSE4S2AV/MHEDKB2XIYssb7su3BXDgQ4+DKYK2j8BvfAoq\nZ5gXi9J3teQbkKqaXeKZku0Gmw9fEvIsXvbueLl63JsHeVOWMEGtL6hauiWdpIZ5\njrQxK9+RD+XSJISSn14Hc+JGLyyqQpE9BtFBb8kBYQKBgQD6oqcOOJrKRVuz2dI6\nuzFvvTTzgXGawCWuUkRAjgXoem+1SSi+z79KCihFy49yyke5B+j/soloa42tiB9X\nJYh6xuoYmuik6qVxhTRB1x38ff+6k5uHbrV0oAk0gG2+fZfYXPpSu4Mwc3nfmOAn\nKIZZNDSULDy0HPnIYZJhHJIKaQKBgQDM45/yp+j+MOYNY1Xvvfd3ArLAB5k870vB\neSH8VTNU8w8tw7WIG/mX9xg1JUgV0f+dO5+vok8Jq+BlBxxCi3EZElZJmH83JnCi\nCaWWZwXkqfu9NtVBFBISUcumTVWl/DoJuy9n8+UbyRafgz89V13c5dj7QdViF30z\nd1F5Yl+AYQKBgFCWG8Cm0p5WzrV1Q/M+XRbgbzYcWLq5LWRvbyKSh7PIKkLP0xoH\nEipsOaa3XNg70fPcZz5P2X6JlnRFYE5U8x0G+B4RMNxV1fw6KCNDV5DnsmH7M/bH\n0fA9xLfs01x8ZWZb/uC7CeN6PaV3MhtlHE1yS7WYw6vl5SpYtQgkd5CBAoGAa+LM\nHU0XHYoICTKuVKAWB1+vWfhmUzS6EjVDlQgUEH4wFuv/0ZzRb5iX8Zwg+gRq8ZMs\nwaHYtoH/lZMJ6WxdcFM8hmI7UoH2OwyTWcAD1WVAfmC6KBt2bJkPgBEmsVFAClG7\nY6SEln3rYLEOgrFXZnLNL3h58L3nmksQ5rbLDOECfyRJd9bIjwBInnlOpcPXWlvo\nAcAB4AgaCyhy4ZwiE/sSYIIKaqXHq9Ru67lvjtJY29PBJM+enDPixgb/jr971vef\nCjl6T9f2IG1kXjiSM6E2fQXeIOxG4dDLipY7Lh0nljkLx1PHJmGLBJlT5a45jGlD\nrwcw7JeSLuGanYXOKww=\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@mczen-1b854.iam.gserviceaccount.com",
  client_id: "102865317944418938158",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40mczen-1b854.iam.gserviceaccount.com",
  universe_domain: "googleapis.com"
};

let firebaseApp: App | null = null;

try {
  const existingApps = getApps();
  if (existingApps.length === 0) {
    firebaseApp = initializeApp({
      credential: cert(serviceAccount as any),
    });
    console.log('[Firebase] Admin SDK initialized successfully for project:', serviceAccount.project_id);
  } else {
    firebaseApp = existingApps[0];
  }
} catch (error) {
  console.error('[Firebase] Failed to initialize Firebase Admin SDK:', error);
}

export { firebaseApp };
