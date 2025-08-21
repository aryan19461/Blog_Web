import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PenTool } from "lucide-react";
import "../styles/login.css";
import "../styles/theme.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleSendOtp = () => {
    if (!email.trim()) return alert("Enter a valid email.");
    const code = generateOtp();
    setGeneratedOtp(code);
    setStep(2);
    alert(`Demo OTP for ${email}: ${code}`); // simulate email
  };

  const handleVerifyOtp = () => {
    if (otp === generatedOtp) {
      localStorage.setItem("currentUser", JSON.stringify({ email }));
      navigate("/feed");
    } else {
      alert("Incorrect OTP. Try again.");
    }
  };

  return (
    <div className="login-wrap bg-aurora">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="login-card"
      >
        <div className="logo">
          <div className="logo-badge">
            <PenTool size={36} />
          </div>
          <h1>BlogIt</h1>
          <p className="subtitle">Write with Right content.</p>
        </div>

        

        {step === 1 && (
          <>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
            <button onClick={handleSendOtp} className="btn-primary">
              Send OTP
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="field otp"
            />
            <button onClick={handleVerifyOtp} className="btn-success">
              Verify & Continue
            </button>
            <button onClick={() => setStep(1)} className="btn-ghost">
              Use another email
            </button>
          </>
        )}

        
      </motion.div>
    </div>
  );
}
