import { useEffect, useState } from "react";
import API from "./services/api";

function App() {
    const [message, setMessage] = useState("Connecting to backend...");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkBackend = async () => {
            try {
                const response = await API.get("/api/health");

                setMessage(response.data.message);
            } catch (error) {
                console.error("Backend connection failed:", error);
                setMessage("Unable to connect to backend");
            } finally {
                setLoading(false);
            }
        };

        checkBackend();
    }, []);

    return (
        <div>
            <h1>Sandhya Health Care Services</h1>

            <h2>Backend Connection Test</h2>

            <p>
                {loading ? "Checking..." : message}
            </p>
        </div>
    );
}

export default App;