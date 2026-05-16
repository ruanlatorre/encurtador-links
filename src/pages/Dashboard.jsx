import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/Header";
import { FiCopy, FiTrash2, FiExternalLink, FiLink2, FiMousePointer, FiCalendar, FiCheck } from "react-icons/fi";
import "./Dashboard.css";

function generateCode(length = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Escuta em tempo real os links do usuário
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "links"),
      where("uid", "==", user.uid)
      // orderBy removido para evitar erro de índice
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        
        // Ordenação manual por data (mais recente primeiro)
        const sortedData = data.sort((a, b) => {
          const dateA = a.createdAt?.toDate() || 0;
          const dateB = b.createdAt?.toDate() || 0;
          return dateB - dateA;
        });

        setLinks(sortedData);
      },
      (error) => {
        console.error("Erro no Firestore (onSnapshot):", error);
      }
    );

    return unsubscribe;
  }, [user]);

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    // Validação simples de URL
    let finalUrl = url.trim();
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = "https://" + finalUrl;
    }

    try {
      new URL(finalUrl);
    } catch {
      alert("URL inválida. Por favor, insira uma URL válida.");
      return;
    }

    setLoading(true);
    try {
      const code = generateCode();
      await addDoc(collection(db, "links"), {
        originalUrl: finalUrl,
        code,
        clicks: 0,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
      setUrl("");
    } catch (err) {
      console.error("Erro ao encurtar:", err);
      alert("Erro ao encurtar o link. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (code) => {
    const shortUrl = `${window.location.origin}/r/${code}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(code);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = shortUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedId(code);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este link?")) return;
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, "links", id));
    } catch (err) {
      console.error("Erro ao excluir:", err);
      alert("Erro ao excluir o link.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Agora";
    const date = timestamp.toDate();
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="dashboard-page">
      <Header />

      <main className="dashboard-main">
        <div className="dashboard-content">
          {/* Shortener Form */}
          <section className="shortener-section">
            <div className="shortener-card">
              <div className="shortener-header">
                <FiLink2 size={24} />
                <div>
                  <h2>Encurtar URL</h2>
                  <p>Cole sua URL longa e gere um link curto instantaneamente</p>
                </div>
              </div>
              <form onSubmit={handleShorten} className="shortener-form">
                <div className="shortener-input-wrapper">
                  <input
                    id="url-input"
                    type="text"
                    placeholder="Cole sua URL aqui... ex: https://exemplo.com/pagina-muito-longa"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                  <button
                    id="shorten-btn"
                    type="submit"
                    className="btn-shorten"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="btn-spinner-sm"></div>
                    ) : (
                      <>
                        <FiLink2 size={18} />
                        <span>Encurtar</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Links List */}
          <section className="links-section">
            <div className="links-header">
              <h3>Seus Links ({links.length})</h3>
              {links.length > 0 && (
                <span className="links-realtime-badge">
                  <span className="pulse-dot"></span>
                  Tempo real
                </span>
              )}
            </div>

            {links.length === 0 ? (
              <div className="links-empty">
                <div className="empty-icon">🔗</div>
                <h4>Nenhum link encurtado ainda</h4>
                <p>Cole uma URL acima para criar seu primeiro link curto!</p>
              </div>
            ) : (
              <div className="links-list">
                {links.map((link) => (
                  <div
                    key={link.id}
                    className={`link-card ${deletingId === link.id ? "deleting" : ""}`}
                  >
                    <div className="link-info">
                      <div className="link-short">
                        <a
                          href={`/r/${link.code}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-short-url"
                        >
                          {window.location.host}/r/{link.code}
                        </a>
                        <FiExternalLink size={14} className="link-external" />
                      </div>
                      <p className="link-original" title={link.originalUrl}>
                        {link.originalUrl}
                      </p>
                      <div className="link-meta">
                        <span className="link-clicks">
                          <FiMousePointer size={14} />
                          {link.clicks} {link.clicks === 1 ? "clique" : "cliques"}
                        </span>
                        <span className="link-date">
                          <FiCalendar size={14} />
                          {formatDate(link.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="link-actions">
                      <button
                        onClick={() => handleCopy(link.code)}
                        className={`btn-action btn-copy ${copiedId === link.code ? "copied" : ""}`}
                        title="Copiar link"
                      >
                        {copiedId === link.code ? (
                          <>
                            <FiCheck size={16} />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <FiCopy size={16} />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(link.id)}
                        className="btn-action btn-delete"
                        disabled={deletingId === link.id}
                        title="Excluir link"
                      >
                        <FiTrash2 size={16} />
                        <span>Excluir</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
