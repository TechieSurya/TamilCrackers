import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '/src/firebase/config'; // Import auth from the new firebase.js file

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true); // Initial state is loading

    useEffect(() => {
        // onAuthStateChanged listens for user session changes (sign-in, sign-out, token refresh)
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user);
            // Once we get a definitive answer (user or null), we set loading to false.
            setLoading(false); 
        });

        // Cleanup subscription on unmount
        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        loading,
    };

    return (
        <AuthContext.Provider value={value}>
            {/* Render a loading indicator until the Firebase SDK confirms the auth state.
              This prevents the "flicker/revert" issue.
            */}
            {loading ? (
                <div className="flex items-center justify-center h-screen bg-gray-50">
                    <div className="text-lg font-semibold text-gray-700">Loading Application...</div>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
};