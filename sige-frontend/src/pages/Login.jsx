import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import logo from "../imagens/logoruseth.png"; // logo dentro de src/imagens

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, senha);
      setErro("");
    } catch (err) {
      setErro(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#1f1f1f",
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "40px",
          borderRadius: "8px",
          width: "360px",
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          alignItems: "center",
        }}
      >
        {/* Logo */}
        <img
          src={logo}
          alt="Logo da escola"
          style={{
            width: "160px",
            height: "auto",
            marginBottom: "15px",
          }}
        />

        {/* Título */}
        <h2
          style={{
            textAlign: "center",
            marginBottom: "10px",
            color: "#333",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          Login SIGE
        </h2>

        {erro && <p style={{ color: "red", textAlign: "center" }}>{erro}</p>}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            width: "100%",
          }}
        >
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              outline: "none",
            }}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              outline: "none",
            }}
            required
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "8px", // botão um pouco menor
              borderRadius: "4px",
              border: "none",
              backgroundColor: loading ? "#555" : "#000",
              color: "#fff",
              fontSize: "14px", // fonte menor
              width: "100px", // largura reduzida
              alignSelf: "center", // centralizar botão
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.3s",
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
