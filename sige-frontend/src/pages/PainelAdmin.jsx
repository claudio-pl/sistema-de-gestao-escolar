import { useState, useEffect } from "react";
import axios from "axios";
import sair from "../imagens/sair1.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../painel.css";

export default function PainelAdmin() {
  const [aba, setAba] = useState("usuarios");

  // Logout
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ===== Dados principais =====
  const [usuarios, setUsuarios] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [turmas, setTurmas] = useState([]);

  // Novas tabelas
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [professores, setProfessores] = useState([]);
  const [planoLectivo, setPlanoLectivo] = useState([]);

  // ===== Filtros =====
  const [filtroUsuario, setFiltroUsuario] = useState("");
  const [filtroCurso, setFiltroCurso] = useState("");
  const [filtroDisciplina, setFiltroDisciplina] = useState("");
  const [filtroTurma, setFiltroTurma] = useState("");
  const [filtroClasse, setFiltroClasse] = useState("");
  const [filtroPeriodo, setFiltroPeriodo] = useState("");
  const [filtroProfessor, setFiltroProfessor] = useState("");
  const [filtroAnoLectivo, setFiltroAnoLectivo] = useState("");

  // ===== Formulários existentes =====
  const [formUsuario, setFormUsuario] = useState({ nome: "", email: "", senha: "", tipo: "professor", contacto: "" });
  const [formCurso, setFormCurso] = useState({ nome: "", area: "Saúde" });
  const [formDisciplina, setFormDisciplina] = useState({ nome: "" });
  const [formTurma, setFormTurma] = useState({ nome: "A" });

  // ===== Novos formulários =====
  const [formClasse, setFormClasse] = useState({ nome: "10ª" });
  const [formPeriodo, setFormPeriodo] = useState({ nome: "" });
  const [formProfessor, setFormProfessor] = useState({ usuario_id: "", nome: "", email: "", contacto: "" });
  const [formPlano, setFormPlano] = useState({
    turma_id: "",
    disciplina_id: "",
    professor_id: "",
    curso_id: "",
    classe_id: "",
    periodo_id: "",
    ano_lectivo: ""
  });

  // Mostrar formulários
  const [showFormUsuarios, setShowFormUsuarios] = useState(false);
  const [showFormCursos, setShowFormCursos] = useState(false);
  const [showFormDisciplinas, setShowFormDisciplinas] = useState(false);
  const [showFormTurmas, setShowFormTurmas] = useState(false);

  const [showFormClasses, setShowFormClasses] = useState(false);
  const [showFormPeriodos, setShowFormPeriodos] = useState(false);
  const [showFormProfessores, setShowFormProfessores] = useState(false);
  const [showFormPlano, setShowFormPlano] = useState(false);

  // Edit IDs
  const [editUsuarioId, setEditUsuarioId] = useState(null);
  const [editCursoId, setEditCursoId] = useState(null);
  const [editDisciplinaId, setEditDisciplinaId] = useState(null);
  const [editTurmaId, setEditTurmaId] = useState(null);

  const [editClasseId, setEditClasseId] = useState(null);
  const [editPeriodoId, setEditPeriodoId] = useState(null);
  const [editProfessorId, setEditProfessorId] = useState(null);
  const [editPlanoId, setEditPlanoId] = useState(null);

  // Paginação
  const itensPorPagina = 10;
  const [paginaUsuarios, setPaginaUsuarios] = useState(1);
  const [paginaCursos, setPaginaCursos] = useState(1);
  const [paginaDisciplinas, setPaginaDisciplinas] = useState(1);
  const [paginaTurmas, setPaginaTurmas] = useState(1);
  const [paginaClasses, setPaginaClasses] = useState(1);
  const [paginaPeriodos, setPaginaPeriodos] = useState(1);
  const [paginaProfessores, setPaginaProfessores] = useState(1);
  const [paginaPlano, setPaginaPlano] = useState(1);

  // ===== Carregar dados =====
  useEffect(() => {
    fetchUsuarios();
    fetchCursos();
    fetchDisciplinas();
    fetchTurmas();
    fetchClasses();
    fetchPeriodos();
    fetchProfessores();
    fetchPlanoLectivo();
  }, []);

  // ----- Fetchers existentes (mantidos) -----
  const fetchUsuarios = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar usuários");
    }
  };

  const fetchCursos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/cursos");
      setCursos(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar cursos");
    }
  };

  const fetchDisciplinas = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/disciplinas");
      setDisciplinas(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar disciplinas");
    }
  };

  const fetchTurmas = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/turmas");
      setTurmas(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar turmas");
    }
  };

  // ----- Novos fetchers (usando endpoints confirmados) -----
  const fetchClasses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/classes");
      setClasses(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar classes");
    }
  };

  const fetchPeriodos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/periodos");
      setPeriodos(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar períodos");
    }
  };

  const fetchProfessores = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/professores");
      setProfessores(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar professores");
    }
  };

  const fetchPlanoLectivo = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/plano-lectivo");
      setPlanoLectivo(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar plano lectivo");
    }
  };

  // ===== CRUD existentes (mantidos) =====
  // Usuários
  const handleUsuarioSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editUsuarioId) {
        await axios.put(`http://localhost:5000/api/usuarios/${editUsuarioId}`, formUsuario);
        setEditUsuarioId(null);
        alert("Usuário atualizado com sucesso!");
      } else {
        await axios.post("http://localhost:5000/api/usuarios", formUsuario);
        alert("Usuário adicionado com sucesso!");
      }
      setFormUsuario({ nome: "", email: "", senha: "", tipo: "professor", contacto: "" });
      fetchUsuarios();
      setShowFormUsuarios(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar usuário");
    }
  };

  const handleUsuarioEdit = (u) => {
    setFormUsuario({ nome: u.nome, email: u.email, senha: "", tipo: u.tipo, contacto: u.contacto || "" });
    setEditUsuarioId(u.id);
    setShowFormUsuarios(true);
  };

  const handleUsuarioDelete = async (id) => {
    if (!confirm("Deseja realmente remover este usuário?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/usuarios/${id}`);
      alert("Usuário removido!");
      fetchUsuarios();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover usuário");
    }
  };

  // Cursos
const handleChange = (e) => {
  const { name, value } = e.target;
  setFormCurso((prev) => ({
    ...prev,
    [name]: value
  }));
};

  const handleCursoSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCursoId) {
        await axios.put(`http://localhost:5000/api/cursos/${editCursoId}`, formCurso);
        setEditCursoId(null);
        alert("Curso atualizado!");
      } else {
        await axios.post("http://localhost:5000/api/cursos", formCurso);
        alert("Curso adicionado!");
      }
      setFormCurso({ nome: "", area: "Saúde" });
      fetchCursos();
      setShowFormCursos(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar curso");
    }
  };

  const handleCursoEdit = (c) => {
    setFormCurso({ nome: c.nome, area: c.area });
    setEditCursoId(c.id);
    setShowFormCursos(true);
  };

  const handleCursoDelete = async (id) => {
    if (!confirm("Deseja remover este curso?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/cursos/${id}`);
      alert("Curso removido!");
      fetchCursos();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover curso");
    }
  };

  // Disciplinas
  const handleDisciplinaSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editDisciplinaId) {
        await axios.put(`http://localhost:5000/api/disciplinas/${editDisciplinaId}`, formDisciplina);
        setEditDisciplinaId(null);
        alert("Disciplina atualizada!");
      } else {
        await axios.post("http://localhost:5000/api/disciplinas", formDisciplina);
        alert("Disciplina adicionada!");
      }
      setFormDisciplina({ nome: "" });
      fetchDisciplinas();
      setShowFormDisciplinas(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar disciplina");
    }
  };

  const handleDisciplinaEdit = (d) => {
    setFormDisciplina({ nome: d.nome });
    setEditDisciplinaId(d.id);
    setShowFormDisciplinas(true);
  };

  const handleDisciplinaDelete = async (id) => {
    if (!confirm("Deseja remover esta disciplina?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/disciplinas/${id}`);
      alert("Disciplina removida!");
      fetchDisciplinas();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover disciplina");
    }
  };

  // Turmas
  const handleTurmaSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTurmaId) {
        await axios.put(`http://localhost:5000/api/turmas/${editTurmaId}`, formTurma);
        setEditTurmaId(null);
        alert("Turma atualizada!");
      } else {
        await axios.post("http://localhost:5000/api/turmas", formTurma);
        alert("Turma adicionada!");
      }
      setFormTurma({ nome: "A" });
      fetchTurmas();
      setShowFormTurmas(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar turma");
    }
  };

  const handleTurmaEdit = (t) => {
    setFormTurma({ nome: t.nome });
    setEditTurmaId(t.id);
    setShowFormTurmas(true);
  };

  const handleTurmaDelete = async (id) => {
    if (!confirm("Deseja remover esta turma?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/turmas/${id}`);
      alert("Turma removida!");
      fetchTurmas();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover turma");
    }
  };

  // ===== NOVOS CRUD =====
  // Classes
  const handleClasseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editClasseId) {
        await axios.put(`http://localhost:5000/api/classes/${editClasseId}`, formClasse);
        setEditClasseId(null);
        alert("Classe atualizada!");
      } else {
        await axios.post("http://localhost:5000/api/classes", formClasse);
        alert("Classe adicionada!");
      }
      setFormClasse({ nome: "10ª" });
      fetchClasses();
      setShowFormClasses(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar classe");
    }
  };

  const handleClasseEdit = (c) => {
    setFormClasse({ nome: c.nome });
    setEditClasseId(c.id);
    setShowFormClasses(true);
  };

  const handleClasseDelete = async (id) => {
    if (!confirm("Deseja remover esta classe?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/classes/${id}`);
      alert("Classe removida!");
      fetchClasses();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover classe");
    }
  };

  // Periodos
  const handlePeriodoSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPeriodoId) {
        await axios.put(`http://localhost:5000/api/periodos/${editPeriodoId}`, formPeriodo);
        setEditPeriodoId(null);
        alert("Período atualizado!");
      } else {
        await axios.post("http://localhost:5000/api/periodos", formPeriodo);
        alert("Período adicionado!");
      }
      setFormPeriodo({ nome: "" });
      fetchPeriodos();
      setShowFormPeriodos(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar período");
    }
  };

  const handlePeriodoEdit = (p) => {
    setFormPeriodo({ nome: p.nome });
    setEditPeriodoId(p.id);
    setShowFormPeriodos(true);
  };

  const handlePeriodoDelete = async (id) => {
    if (!confirm("Deseja remover este período?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/periodos/${id}`);
      alert("Período removido!");
      fetchPeriodos();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover período");
    }
  };

  // Professores
  const handleProfessorSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editProfessorId) {
        await axios.put(`http://localhost:5000/api/professores/${editProfessorId}`, formProfessor);
        setEditProfessorId(null);
        alert("Professor atualizado!");
      } else {
        await axios.post("http://localhost:5000/api/professores", formProfessor);
        alert("Professor adicionado!");
      }
      setFormProfessor({ usuario_id: "", nome: "", email: "", contacto: "" });
      fetchProfessores();
      setShowFormProfessores(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar professor");
    }
  };

  const handleProfessorEdit = (p) => {
    setFormProfessor({ usuario_id: p.usuario_id || "", nome: p.nome || "", email: p.email || "", contacto: p.contacto || "" });
    setEditProfessorId(p.id);
    setShowFormProfessores(true);
  };

  const handleProfessorDelete = async (id) => {
    if (!confirm("Deseja remover este professor?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/professores/${id}`);
      alert("Professor removido!");
      fetchProfessores();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover professor");
    }
  };

  // Plano Lectivo
  const handlePlanoSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPlanoId) {
        await axios.put(`http://localhost:5000/api/plano-lectivo/${editPlanoId}`, formPlano);
        setEditPlanoId(null);
        alert("Entrada do plano atualizada!");
      } else {
        await axios.post("http://localhost:5000/api/plano-lectivo", formPlano);
        alert("Entrada do plano adicionada!");
      }
      setFormPlano({ turma_id: "", disciplina_id: "", professor_id: "", curso_id: "", classe_id: "", periodo_id: "", ano_lectivo: "" });
      fetchPlanoLectivo();
      setShowFormPlano(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar plano lectivo");
    }
  };

  const handlePlanoEdit = (pl) => {
    setFormPlano({
      turma_id: pl.turma_id || "",
      disciplina_id: pl.disciplina_id || "",
      professor_id: pl.professor_id || "",
      curso_id: pl.curso_id || "",
      classe_id: pl.classe_id || "",
      periodo_id: pl.periodo_id || "", 
      ano_lectivo: pl.ano_lectivo || "",
    });
    setEditPlanoId(pl.id);
    setShowFormPlano(true);
  };

  const handlePlanoDelete = async (id) => {
    if (!confirm("Deseja remover esta entrada do plano?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/plano-lectivo/${id}`);
      alert("Entrada removida!");
      fetchPlanoLectivo();
    } catch (err) {
      console.error(err);
      alert("Erro ao remover entrada do plano");
    }
  };

  // ===== Render =====
  return (
    <div className="painel" style={{ padding: 16 }}>

      {/* Menu de Abas */}
      <div className="painel" >
        <nav style={{ display: "flex", gap: "1rem", marginBottom: "1rem", backgroundColor: "lightgray", padding: "10px" }} className="cabecalho">
          <button onClick={() => setAba("usuarios")} className={`px-4 py-2 rounded ${aba==="usuarios"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Usuários</button>
          <button onClick={() => setAba("cursos")} className={`px-4 py-2 rounded ${aba==="cursos"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Cursos</button>
          <button onClick={() => setAba("disciplinas")} className={`px-4 py-2 rounded ${aba==="disciplinas"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Disciplinas</button>
          <button onClick={() => setAba("turmas")} className={`px-4 py-2 rounded ${aba==="turmas"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Turmas</button>

          {/* Novas abas */}
          <button onClick={() => setAba("classes")} className={`px-4 py-2 rounded ${aba==="classes"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Classes</button>
          <button onClick={() => setAba("periodos")} className={`px-4 py-2 rounded ${aba==="periodos"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Períodos</button>
          <button onClick={() => setAba("professores")} className={`px-4 py-2 rounded ${aba==="professores"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Professores</button>
          <button onClick={() => setAba("plano")} className={`px-4 py-2 rounded ${aba==="plano"?"bg-blue-500 text-white":"bg-gray-200"}`}style={{ backgroundColor: "#eafbe9",borderRadius: "4px",color:"#000000ff"}} >Plano Lectivo</button>

          <button
            onClick={handleLogout}
            style={{
              marginLeft: "auto",
              backgroundColor: "#eafbe9",
              border: "none",
              padding: "3px 6px",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            <img src={sair} alt="sair1" style={{ width: "25px", height: "20px", marginBottom: "auto" }} />
          </button>
        </nav>
      </div>

      {/* ================= USUÁRIOS (mantido) ================= */}
      {aba === "usuarios" && (
        <div className="mb-6">
          <button onClick={() => setShowFormUsuarios(!showFormUsuarios)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormUsuarios ? "Fechar Formulário" : "➕ Novo Usuário"}
          </button>

          {showFormUsuarios && (
            <form onSubmit={handleUsuarioSubmit} className="grid grid-cols-2 gap-4 mb-4 p-4 border rounded shadow">
              <input type="text" placeholder="Nome" value={formUsuario.nome} onChange={e=>setFormUsuario({...formUsuario,nome:e.target.value})} className="border p-2"/>
              <input type="email" placeholder="Email" value={formUsuario.email} onChange={e=>setFormUsuario({...formUsuario,email:e.target.value})} className="border p-2"/>
              <input type="text" placeholder="Senha" value={formUsuario.senha} onChange={e=>setFormUsuario({...formUsuario,senha:e.target.value})} className="border p-2"/>
              <select value={formUsuario.tipo} onChange={e=>setFormUsuario({...formUsuario,tipo:e.target.value})} className="border p-2">
                <option value="professor">Professor</option>
                <option value="administrativo_financeiro">administrativo/Financeiro</option>
                <option value="direcao">Direção</option>
                <option value="admin_sistema">Admin_Sistema</option>
              </select>
              <input type="text" placeholder="Contacto" value={formUsuario.contacto} onChange={e=>setFormUsuario({...formUsuario,contacto:e.target.value})} className="border p-2"/>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editUsuarioId ? "Atualizar" : "Adicionar"}</button>
            </form>
          )}

          <input type="text" placeholder="Filtrar usuários..." value={filtroUsuario} onChange={e=>setFiltroUsuario(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Email</th>
                <th className="p-2 border">Tipo</th>
                <th className="p-2 border">Contacto</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {usuarios
                .filter(u =>
                  u.nome?.toLowerCase().includes(filtroUsuario.toLowerCase()) ||
                  u.email?.toLowerCase().includes(filtroUsuario.toLowerCase()) ||
                  u.tipo?.toLowerCase().includes(filtroUsuario.toLowerCase())
                )
                .slice((paginaUsuarios-1)*itensPorPagina, paginaUsuarios*itensPorPagina)
                .map(u => (
                <tr key={u.id} className="hover:bg-gray-100">
                  <td className="border p-1">{u.nome}</td>
                  <td className="border p-1">{u.email}</td>
                  <td className="border p-1">{u.tipo}</td>
                  <td className="border p-1">{u.contacto}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleUsuarioEdit(u)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleUsuarioDelete(u.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaUsuarios===1} onClick={()=>setPaginaUsuarios(paginaUsuarios-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaUsuarios}</span>
            <button disabled={paginaUsuarios*itensPorPagina >= usuarios.length} onClick={()=>setPaginaUsuarios(paginaUsuarios+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= CURSOS (mantido) ================= */}
      {aba === "cursos" && (
        <div className="mb-6">
          <button onClick={() => setShowFormCursos(!showFormCursos)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormCursos ? "Fechar Formulário" : "➕ Novo Curso"}
          </button>

          {showFormCursos && (
  <form onSubmit={handleCursoSubmit} className="flex gap-2 mb-4 p-4 border rounded shadow">
    <input
      type="text"
      name="nome"
      placeholder="Nome do curso"
      value={formCurso.nome}
      onChange={handleChange}
      className="border p-2"
      required
    />
    <select
      name="area"
      value={formCurso.area}
      onChange={handleChange}
      className="border p-2"
      required
    >
      <option value="">Área de Conhecimento</option>
      <option value="Saúde">Saúde</option>
      <option value="Industriais">Industriais</option>
      <option value="Administração e serviços">Administração e serviços</option>
    </select>
    <button type="submit" className="bg-blue-500 text-white p-2 rounded">
      {editCursoId ? "Atualizar" : "Adicionar"}
    </button>
  </form>
)}


          <input type="text" placeholder="Filtrar cursos..." value={filtroCurso} onChange={e=>setFiltroCurso(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Área de Conhecimento</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {cursos
                .filter(c => (c.nome||"").toLowerCase().includes(filtroCurso.toLowerCase()) || (c.area||"").toLowerCase().includes(filtroCurso.toLowerCase()))
                .slice((paginaCursos-1)*itensPorPagina, paginaCursos*itensPorPagina)
                .map(c => (
                <tr key={c.id} className="hover:bg-gray-100">
                  <td className="border p-1">{c.nome}</td>
                  <td className="border p-1">{c.area}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleCursoEdit(c)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleCursoDelete(c.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaCursos===1} onClick={()=>setPaginaCursos(paginaCursos-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaCursos}</span>
            <button disabled={paginaCursos*itensPorPagina >= cursos.length} onClick={()=>setPaginaCursos(paginaCursos+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= DISCIPLINAS (mantido) ================= */}
      {aba === "disciplinas" && (
        <div className="mb-6">
          <button onClick={() => setShowFormDisciplinas(!showFormDisciplinas)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormDisciplinas ? "Fechar Formulário" : "➕ Nova Disciplina"}
          </button>

          {showFormDisciplinas && (
            <form onSubmit={handleDisciplinaSubmit} className="flex gap-2 mb-4 p-4 border rounded shadow">
              <input type="text" placeholder="Nome da disciplina" value={formDisciplina.nome} onChange={e=>setFormDisciplina({nome:e.target.value})} className="border p-2"/>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editDisciplinaId ? "Atualizar" : "Adicionar"}</button>
            </form>
          )}

          <input type="text" placeholder="Filtrar disciplinas..." value={filtroDisciplina} onChange={e=>setFiltroDisciplina(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {disciplinas
                .filter(d => (d.nome||"").toLowerCase().includes(filtroDisciplina.toLowerCase()))
                .slice((paginaDisciplinas-1)*itensPorPagina, paginaDisciplinas*itensPorPagina)
                .map(d => (
                <tr key={d.id} className="hover:bg-gray-100">
                  <td className="border p-1">{d.nome}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleDisciplinaEdit(d)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleDisciplinaDelete(d.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaDisciplinas===1} onClick={()=>setPaginaDisciplinas(paginaDisciplinas-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaDisciplinas}</span>
            <button disabled={paginaDisciplinas*itensPorPagina >= disciplinas.length} onClick={()=>setPaginaDisciplinas(paginaDisciplinas+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= TURMAS (mantido) ================= */}
      {aba === "turmas" && (
        <div className="mb-6">
          <button onClick={() => setShowFormTurmas(!showFormTurmas)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormTurmas ? "Fechar Formulário" : "➕ Nova Turma"}
          </button>

          {showFormTurmas && (
            <form onSubmit={handleTurmaSubmit} className="flex gap-2 mb-4 p-4 border rounded shadow">
              <input type="text" placeholder="Nome da turma" value={formTurma.nome} onChange={e=>setFormTurma({nome:e.target.value})} className="border p-2"/>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editTurmaId ? "Atualizar" : "Adicionar"}</button>
            </form>
          )}

          <input type="text" placeholder="Filtrar turmas..." value={filtroTurma} onChange={e=>setFiltroTurma(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {turmas
                .filter(t => String(t.nome || "").toLowerCase().includes(filtroTurma.toLowerCase()))
                .slice((paginaTurmas-1)*itensPorPagina, paginaTurmas*itensPorPagina)
                .map(t => (
                <tr key={t.id} className="hover:bg-gray-100">
                  <td className="border p-1">{t.nome}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleTurmaEdit(t)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleTurmaDelete(t.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaTurmas===1} onClick={()=>setPaginaTurmas(paginaTurmas-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaTurmas}</span>
            <button disabled={paginaTurmas*itensPorPagina >= turmas.length} onClick={()=>setPaginaTurmas(paginaTurmas+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= CLASSES (nova) ================= */}
      {aba === "classes" && (
        <div className="mb-6">
          <button onClick={() => setShowFormClasses(!showFormClasses)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormClasses ? "Fechar Formulário" : "➕ Nova Classe"}
          </button>

          {showFormClasses && (
            <form onSubmit={handleClasseSubmit} className="flex gap-2 mb-4 p-4 border rounded shadow">
              <select value={formClasse.nome} onChange={e=>setFormClasse({nome:e.target.value})} className="border p-2">
                <option value="10ª">10ª</option>
                <option value="11ª">11ª</option>
                <option value="12ª">12ª</option>
              </select>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editClasseId ? "Atualizar" : "Adicionar"}</button>
            </form>
          )}

          <input type="text" placeholder="Filtrar classes..." value={filtroClasse} onChange={e=>setFiltroClasse(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {classes
                .filter(c => String(c.nome || "").toLowerCase().includes(filtroClasse.toLowerCase()))
                .slice((paginaClasses-1)*itensPorPagina, paginaClasses*itensPorPagina)
                .map(c => (
                <tr key={c.id} className="hover:bg-gray-100">
                  <td className="border p-1">{c.nome}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleClasseEdit(c)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleClasseDelete(c.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaClasses===1} onClick={()=>setPaginaClasses(paginaClasses-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaClasses}</span>
            <button disabled={paginaClasses*itensPorPagina >= classes.length} onClick={()=>setPaginaClasses(paginaClasses+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= PERÍODOS (nova) ================= */}
      {aba === "periodos" && (
        <div className="mb-6">
          <button onClick={() => setShowFormPeriodos(!showFormPeriodos)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormPeriodos ? "Fechar Formulário" : "➕ Novo Período"}
          </button>

          {showFormPeriodos && (
            <form onSubmit={handlePeriodoSubmit} className="flex gap-2 mb-4 p-4 border rounded shadow">
              <input type="text" placeholder="Nome do período (ex: Manhã / Tarde)" value={formPeriodo.nome} onChange={e=>setFormPeriodo({nome:e.target.value})} className="border p-2"/>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editPeriodoId ? "Atualizar" : "Adicionar"}</button>
            </form>
          )}

          <input type="text" placeholder="Filtrar períodos..." value={filtroPeriodo} onChange={e=>setFiltroPeriodo(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {periodos
                .filter(p => (p.nome||"").toLowerCase().includes(filtroPeriodo.toLowerCase()))
                .slice((paginaPeriodos-1)*itensPorPagina, paginaPeriodos*itensPorPagina)
                .map(p => (
                <tr key={p.id} className="hover:bg-gray-100">
                  <td className="border p-1">{p.nome}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handlePeriodoEdit(p)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handlePeriodoDelete(p.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaPeriodos===1} onClick={()=>setPaginaPeriodos(paginaPeriodos-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaPeriodos}</span>
            <button disabled={paginaPeriodos*itensPorPagina >= periodos.length} onClick={()=>setPaginaPeriodos(paginaPeriodos+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= PROFESSORES (nova) ================= */}
      {aba === "professores" && (
        <div className="mb-6">
          <button onClick={() => setShowFormProfessores(!showFormProfessores)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormProfessores ? "Fechar Formulário" : "➕ Novo Professor"}
          </button>

          {showFormProfessores && (
            <form onSubmit={handleProfessorSubmit} className="grid grid-cols-2 gap-4 mb-4 p-4 border rounded shadow">
              <select value={formProfessor.usuario_id} onChange={e=>setFormProfessor({...formProfessor, usuario_id: e.target.value})} className="border p-2">
                <option value="">Vincular a um usuário (opcional)</option>
                {usuarios.filter(u=>u.tipo==="professor").map(u=>(
                  <option key={u.id} value={u.id}>{u.nome} ({u.email})</option>
                ))}
              </select>
              <input type="text" placeholder="Nome do professor" value={formProfessor.nome} onChange={e=>setFormProfessor({...formProfessor, nome: e.target.value})} className="border p-2"/>
              <input type="email" placeholder="Email" value={formProfessor.email} onChange={e=>setFormProfessor({...formProfessor, email: e.target.value})} className="border p-2"/>
              <input type="text" placeholder="Contacto" value={formProfessor.contacto} onChange={e=>setFormProfessor({...formProfessor, contacto: e.target.value})} className="border p-2"/>
              <div className="col-span-2">
                <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editProfessorId ? "Atualizar" : "Adicionar"}</button>
              </div>
            </form>
          )}

          <input type="text" placeholder="Filtrar professores..." value={filtroProfessor} onChange={e=>setFiltroProfessor(e.target.value)} className="border p-2 mb-2 w-full"/>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Nome</th>
                <th className="p-2 border">Email</th>
                <th className="p-2 border">Contacto</th>
                <th className="p-2 border">Usuário Vinculado</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {professores
                .filter(p => (p.nome||"").toLowerCase().includes(filtroProfessor.toLowerCase()) || (p.email||"").toLowerCase().includes(filtroProfessor.toLowerCase()))
                .slice((paginaProfessores-1)*itensPorPagina, paginaProfessores*itensPorPagina)
                .map(p => (
                <tr key={p.id} className="hover:bg-gray-100">
                  <td className="border p-1">{p.nome}</td>
                  <td className="border p-1">{p.email}</td>
                  <td className="border p-1">{p.contacto}</td>
                  <td className="border p-1">{p.usuario_email || (p.usuario_id ? `Usuário ID ${p.usuario_id}` : "-")}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handleProfessorEdit(p)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handleProfessorDelete(p.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
          <div className="flex gap-2 mt-2">
            <button disabled={paginaProfessores===1} onClick={()=>setPaginaProfessores(paginaProfessores-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaProfessores}</span>
            <button disabled={paginaProfessores*itensPorPagina >= professores.length} onClick={()=>setPaginaProfessores(paginaProfessores+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

      {/* ================= PLANO LECTIVO (nova) ================= */}
      {aba === "plano" && (
        <div className="mb-6">
          <button onClick={() => setShowFormPlano(!showFormPlano)} className="mb-2 bg-green-500 text-white px-3 py-1 rounded">
            {showFormPlano ? "Fechar Formulário" : "➕ Nova Entrada Plano Lectivo"}
          </button>

          {showFormPlano && (
            <form onSubmit={handlePlanoSubmit} className="grid grid-cols-3 gap-3 mb-4 p-4 border rounded shadow">
              <select value={formPlano.curso_id} onChange={e=>setFormPlano({...formPlano, curso_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Curso</option>
                {cursos.map(c=> <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>

              <select value={formPlano.turma_id} onChange={e=>setFormPlano({...formPlano, turma_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Turma</option>
                {turmas.map(t=> <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>

              <select value={formPlano.disciplina_id} onChange={e=>setFormPlano({...formPlano, disciplina_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Disciplina</option>
                {disciplinas.map(d=> <option key={d.id} value={d.id}>{d.nome}</option>)}
              </select>

              <select value={formPlano.professor_id} onChange={e=>setFormPlano({...formPlano, professor_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Professor</option>
                {professores.map(p=> <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>

              <select value={formPlano.classe_id} onChange={e=>setFormPlano({...formPlano, classe_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Classe</option>
                {classes.map(cl=> <option key={cl.id} value={cl.id}>{cl.nome}</option>)}
              </select>

              <select value={formPlano.periodo_id} onChange={e=>setFormPlano({...formPlano, periodo_id: e.target.value})} className="border p-2">
                <option value="">Selecionar Período</option>
                {periodos.map(pe=> <option key={pe.id} value={pe.id}>{pe.nome}</option>)}
              </select>


              <input type="text" placeholder="Ano Lectivo (ex: 2023/2024)" value={formPlano.ano_lectivo} onChange={e=>setFormPlano({...formPlano, ano_lectivo: e.target.value})} className="border p-2"/>
              
              <div className="col-span-3">
                <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editPlanoId ? "Atualizar" : "Adicionar"}</button>
              </div>
            </form>
          )}

          {/* Filtros (simples) */}
          <div className="filtros" style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            <input placeholder="Filtrar por professor..." value={filtroProfessor} onChange={e=>setFiltroProfessor(e.target.value)} className="border p-2 flex-1"/>
            <input placeholder="Filtrar por turma..." value={filtroTurma} onChange={e=>setFiltroTurma(e.target.value)} className="border p-2 flex-1"/>
            <input placeholder="Filtrar por curso..." value={filtroCurso} onChange={e=>setFiltroCurso(e.target.value)} className="border p-2 flex-1"/>
            <input placeholder="Filtrar por ano letivo..." value={filtroAnoLectivo} onChange={e=>setFiltroAnoLectivo(e.target.value)} className="border p-2 flex-1"/>
          </div>

          <table className="w-full border text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">Professor</th>
                <th className="p-2 border">Disciplina</th>
                <th className="p-2 border">Curso</th>
                <th className="p-2 border">Turma</th>
                <th className="p-2 border">Classe</th>
                <th className="p-2 border">Período</th>
                <th className="p-2 border">Ano Letivo</th>
                <th className="p-2 border">Ações</th>
              </tr>
            </thead>
            <tbody>
              {planoLectivo
                .filter(pl => {
                  const prof = (pl.professor_nome||"").toLowerCase();
                  const turma = String(pl.turma_nome || "").toLowerCase();
                  const curso = String(pl.curso_nome || "").toLowerCase();
                  const matchesProfessor = prof.includes(filtroProfessor.toLowerCase());
                  const matchesTurma = filtroTurma ? turma.includes(filtroTurma.toLowerCase()) : true;
                  const matchesCurso = filtroCurso ? curso.includes(filtroCurso.toLowerCase()) : true;
                  const matchesAnoLectivo = filtroAnoLectivo ? String(pl.ano_lectivo || "").includes(filtroAnoLectivo.toLowerCase()) : true;
                  return matchesProfessor && matchesTurma && matchesCurso && matchesAnoLectivo;
                })
                .slice((paginaPlano-1)*itensPorPagina, paginaPlano*itensPorPagina)
                .map(pl => (
                <tr key={pl.id} className="hover:bg-gray-100">
                  <td className="border p-1">{pl.professor_nome}</td>
                  <td className="border p-1">{pl.disciplina_nome}</td>
                  <td className="border p-1">{pl.curso_nome}</td>
                  <td className="border p-1">{pl.turma_nome}</td>
                  <td className="border p-1">{pl.classe_nome}</td>
                  <td className="border p-1">{pl.periodo_nome}</td>
                  <td className="border p-1">{pl.ano_lectivo}</td>
                  <td className="border p-1 space-x-2">
                    <button onClick={()=>handlePlanoEdit(pl)} className="bg-yellow-400 px-2 rounded">Editar</button>
                    <button onClick={()=>handlePlanoDelete(pl.id)} className="bg-red-500 text-white px-2 rounded">Excluir</button>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>

          <div className="flex gap-2 mt-2">
            <button disabled={paginaPlano===1} onClick={()=>setPaginaPlano(paginaPlano-1)} className="px-2 py-1 border rounded">Anterior</button>
            <span>Página {paginaPlano}</span>
            <button disabled={paginaPlano*itensPorPagina >= planoLectivo.length} onClick={()=>setPaginaPlano(paginaPlano+1)} className="px-2 py-1 border rounded">Próxima</button>
          </div>
        </div>
      )}

    </div>
  );
}
