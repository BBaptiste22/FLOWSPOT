"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

type Session = { accessToken: string; user: { id: string; name: string; email: string } };

export default function RegisterPage() {
  const router = useRouter();
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const session=await apiRequest<Session>("/auth/register",{method:"POST",body:JSON.stringify({name,email,password})});
      localStorage.setItem("flowspot_token",session.accessToken);
      localStorage.setItem("flowspot_user",JSON.stringify(session.user));
      router.replace("/");
    } catch(err) { setError(err instanceof Error ? err.message : "Création du compte impossible."); }
    finally { setLoading(false); }
  }
  return <main style={styles.page}><form onSubmit={submit} style={styles.card}>
    <div style={styles.logo}>flowspot<span style={{color:"#20a77a"}}>.</span></div>
    <p style={styles.eyebrow}>REJOINDRE FLOWSPOT</p><h1>Créer un compte</h1>
    <p style={styles.subtitle}>Créez votre espace pour commencer à gérer vos files.</p>
    {error && <p role="alert" style={styles.error}>{error}</p>}
    <label style={styles.label}>Nom complet</label><input style={styles.input} required maxLength={120} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/>
    <label style={styles.label}>Adresse e-mail</label><input style={styles.input} type="email" required maxLength={160} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
    <label style={styles.label}>Mot de passe</label><input style={styles.input} type="password" required minLength={8} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/>
    <small style={{color:"#77748b"}}>8 caractères minimum.</small>
    <button disabled={loading} style={styles.button}>{loading ? "Création..." : "Créer mon compte"}</button>
    <p style={styles.footer}>Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
  </form></main>;
}
const styles:Record<string,React.CSSProperties>={page:{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f7f7fb",padding:24,fontFamily:"Arial,sans-serif"},card:{width:"100%",maxWidth:420,background:"#fff",padding:40,borderRadius:18,boxShadow:"0 12px 40px #25204a12"},logo:{fontSize:28,fontWeight:800,color:"#26233d",marginBottom:36},eyebrow:{fontSize:11,fontWeight:700,letterSpacing:1.5,color:"#817c9c"},subtitle:{color:"#77748b",fontSize:14,marginBottom:24},label:{display:"block",fontSize:13,fontWeight:700,margin:"16px 0 8px",color:"#343149"},input:{width:"100%",padding:"13px 14px",border:"1px solid #e4e2ed",borderRadius:9,fontSize:14,boxSizing:"border-box"},button:{width:"100%",padding:14,marginTop:24,border:0,borderRadius:9,background:"#6857e8",color:"#fff",fontWeight:700,cursor:"pointer"},error:{background:"#fff0f0",color:"#b42318",padding:12,borderRadius:8,fontSize:13},footer:{fontSize:13,textAlign:"center",marginTop:24,color:"#77748b"}};
