import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API_BASE from '../config/api';

export default function Verify() {
  const [message, setMessage] = useState("Verifying...");
  const [params] = useSearchParams();
  const token = params.get("token");

  useEffect(() => {
    async function verify() {
      const res = await fetch(`${API_BASE.replace('/api/auth', '')}/auth/verify/${token}`);
      const json = await res.json();
      setMessage(json.message);
    }
    verify();
  }, []);

  return (
    <div style={{ color: "white", marginTop: "50px", textAlign: "center" }}>
      <h1>{message}</h1>
    </div>
  );
}
