import { useState } from "react";

function AuthForm({ onAuthSuccess, apiService }) {
  const [isSignUpView, setIsSignUpView] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Password validation function
  const validatePassword = (password) => {
    const minLength = 8;
    const hasUppercase = /[A-Z]/.test(password);

    if (password.length < minLength) {
      return "Password harus memiliki minimal 8 karakter";
    }
    if (!hasUppercase) {
      return "Password harus memiliki minimal 1 huruf kapital";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate password for sign up
    if (isSignUpView) {
      const passwordError = validatePassword(password);
      if (passwordError) {
        setError(passwordError);
        return;
      }

      if (password !== repeatPassword) {
        setError("Password dan konfirmasi password tidak cocok");
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignUpView) {
        // Sign Up Flow
        await apiService.signup(email, password);
        setSuccess("Registrasi berhasil! Silakan masuk.");
        setIsSignUpView(false);
        setPassword("");
        setRepeatPassword("");
      } else {
        // Login Flow
        const data = await apiService.login(email, password);
        localStorage.setItem("token", data.token);
        onAuthSuccess(data.token, data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleView = () => {
    setIsSignUpView(!isSignUpView);
    setError("");
    setSuccess("");
    setEmail("");
    setPassword("");
    setRepeatPassword("");
  };

  // Real-time password strength indicator
  const getPasswordStrength = () => {
    if (!password) return null;

    const hasMinLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);

    if (hasMinLength && hasUppercase) {
      return { text: "Kuat", color: "green" };
    } else if (hasMinLength || hasUppercase) {
      return { text: "Sedang", color: "orange" };
    } else {
      return { text: "Lemah", color: "red" };
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>{isSignUpView ? "Daftar Akun Baru" : "Masuk Ke Sistem"}</h2>
          <p>Silakan isi email dan password Anda di bawah ini</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="alert-message error">{error}</div>}
          {success && <div className="alert-message success">{success}</div>}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {isSignUpView && password && (
              <div className="password-requirements">
                <small style={{ color: strength.color }}>
                  Kekuatan password: {strength.text}
                </small>
                <ul className="requirement-list">
                  <li
                    style={{ color: password.length >= 8 ? "green" : "gray" }}
                  >
                    ✓ Minimal 8 karakter
                  </li>
                  <li
                    style={{ color: /[A-Z]/.test(password) ? "green" : "gray" }}
                  >
                    ✓ Minimal 1 huruf kapital
                  </li>
                </ul>
              </div>
            )}
          </div>

          {isSignUpView && (
            <div className="form-group">
              <label>Repeat Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                required
              />
              {repeatPassword && password !== repeatPassword && (
                <small style={{ color: "red" }}>Password tidak cocok</small>
              )}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? "Memproses..."
              : isSignUpView
                ? "Daftar Sekarang"
                : "Masuk"}
          </button>
        </form>

        <div className="auth-footer">
          {isSignUpView ? (
            <p>
              Sudah punya akun?{" "}
              <button type="button" className="btn-link" onClick={toggleView}>
                Login di sini
              </button>
            </p>
          ) : (
            <p>
              Belum punya akun?{" "}
              <button type="button" className="btn-link" onClick={toggleView}>
                Daftar di sini
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthForm;
