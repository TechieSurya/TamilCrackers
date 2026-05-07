import { useState } from "react";
import { useNavigate } from "react-router-dom";
// Import the necessary Firebase Authentication functions
import { getAuth, signInWithEmailAndPassword } from "firebase/auth"; 

// IMPORTANT: Make sure you import your Firebase app instance
// Assuming your Firebase configuration is in a file like './firebase.js'
// import { app } from './firebase'; 

export default function Login() {
    // Change state variable name from 'username' to 'email'
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    // Get the Firebase Auth instance
    const auth = getAuth(); // If using a separate app instance: getAuth(app);

    const handleLogin = async (e) => { // Must be async
        e.preventDefault();
        setError(""); // Clear any previous errors

        try {
            // 🛑 Call the Firebase sign-in function
            await signInWithEmailAndPassword(auth, email, password);

            // If sign-in is successful, Firebase manages the session token.
            // We can now safely navigate to the dashboard.
            // We no longer need to use localStorage.setItem("adminLoggedIn", "true");
            navigate("/dashboard");

        } catch (firebaseError) {
            console.error("Firebase Login Error:", firebaseError.code, firebaseError.message);

            // Display a user-friendly error message based on common Firebase codes
            if (
                firebaseError.code === 'auth/invalid-email' ||
                firebaseError.code === 'auth/user-not-found' ||
                firebaseError.code === 'auth/wrong-password'
            ) {
                setError("Invalid email or password.");
            } else {
                setError("Login failed. Please check your credentials and try again.");
            }
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-linear-to-br from-gray-100 to-gray-200">
            <form
                onSubmit={handleLogin}
                className="bg-white p-8 rounded-2xl shadow-lg w-80 border border-gray-100"
            >
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                    CrackersShop Admin
                </h2>

                {error && (
                    <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
                )}

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                        Email
                    </label>
                    <input
                        type="email" // Changed type to email
                        placeholder="Enter admin email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-black focus:outline-none"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                        Password
                    </label>
                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-black focus:outline-none"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-black text-white py-2 rounded-lg font-semibold hover:bg-gray-900 transition"
                >
                    Login
                </button>
            </form>
        </div>
    );
}