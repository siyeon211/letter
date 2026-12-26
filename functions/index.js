const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
initializeApp();
const db = getFirestore();

// App Check enforcement helps prevent calls from unverified clients.
// The function returns only the requested letter, never the full collection.
exports.fetchLetterByBirthday = onCall(
  { region: "asia-northeast3", enforceAppCheck: true },
  async (request) => {
    const birthday = String(request.data?.birthday || "").trim();
    if (!/^\\d{4,8}$/.test(birthday)) {
      throw new HttpsError("invalid-argument", "Invalid birthday code.");
    }
    const ref = db.collection("letters").doc(birthday);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpsError("not-found", "Letter not found.");
    const data = snap.data();
    await ref.update({ read: true, lastReadAt: FieldValue.serverTimestamp() });
    return {
      title: String(data.title || ""),
      content: String(data.content || ""),
      paper: String(data.paper || "paper1.png.jpg"),
      bg: String(data.bg || "bg1.jpg.jpg")
    };
  }
);
