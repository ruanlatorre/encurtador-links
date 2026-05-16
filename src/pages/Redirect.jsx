import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";
import "./Redirect.css";

export default function Redirect() {
  const { code } = useParams();
  const [status, setStatus] = useState("loading"); // loading | notfound | error

  useEffect(() => {
    const redirect = async () => {
      try {
        const q = query(
          collection(db, "links"),
          where("code", "==", code)
        );
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          setStatus("notfound");
          return;
        }

        const linkDoc = snapshot.docs[0];
        const linkData = linkDoc.data();

        // Incrementa o contador de cliques
        await updateDoc(doc(db, "links", linkDoc.id), {
          clicks: increment(1),
        });

        // Redireciona para a URL original
        window.location.href = linkData.originalUrl;
      } catch (err) {
        console.error("Erro no redirecionamento:", err);
        setStatus("error");
      }
    };

    redirect();
  }, [code]);

  return (
    <div className="redirect-page">
      <div className="redirect-bg">
        <div className="bg-orb bg-orb-r1"></div>
        <div className="bg-orb bg-orb-r2"></div>
      </div>

      <div className="redirect-card">
        {status === "loading" && (
          <>
            <div className="redirect-spinner"></div>
            <h2>Redirecionando...</h2>
            <p>Você será redirecionado em instantes</p>
          </>
        )}

        {status === "notfound" && (
          <>
            <div className="redirect-icon">🔍</div>
            <h2>Link não encontrado</h2>
            <p>Este link curto não existe ou foi removido.</p>
            <a href="/" className="redirect-home-btn">Ir para o início</a>
          </>
        )}

        {status === "error" && (
          <>
            <div className="redirect-icon">⚠️</div>
            <h2>Erro ao redirecionar</h2>
            <p>Ocorreu um erro. Tente novamente mais tarde.</p>
            <a href="/" className="redirect-home-btn">Ir para o início</a>
          </>
        )}
      </div>
    </div>
  );
}
