import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "/src/firebase/config";

export default function Settings() {
  const [shop, setShop] = useState({
    shopName: "",
    ownerName: "",
    gstin: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    async function loadSettings() {
      const docRef = doc(db, "settings", "shop");
      const snap = await getDoc(docRef);
      if (snap.exists()) setShop(snap.data());
    }
    loadSettings();
  }, []);

  const handleSave = async () => {
    await setDoc(doc(db, "settings", "shop"), shop);
    alert("Settings saved successfully!");
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Shop Settings</h1>

      <div className="bg-white p-6 rounded-2xl shadow-md max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Shop Name</label>
            <input
              className="border p-2 w-full rounded"
              value={shop.shopName}
              onChange={(e) => setShop({ ...shop, shopName: e.target.value })}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Owner Name</label>
            <input
              className="border p-2 w-full rounded"
              value={shop.ownerName}
              onChange={(e) => setShop({ ...shop, ownerName: e.target.value })}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">GSTIN</label>
            <input
              className="border p-2 w-full rounded"
              value={shop.gstin}
              onChange={(e) => setShop({ ...shop, gstin: e.target.value })}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Address</label>
            <textarea
              className="border p-2 w-full rounded"
              value={shop.address}
              onChange={(e) => setShop({ ...shop, address: e.target.value })}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Phone</label>
            <input
              className="border p-2 w-full rounded"
              value={shop.phone}
              onChange={(e) => setShop({ ...shop, phone: e.target.value })}
            />
          </div>

          <button
            onClick={handleSave}
            className="bg-black text-white px-6 py-2 rounded-lg mt-3"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
