import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import sair from "../imagens/sair1.png";
import estudo from "../imagens/estudo.png";
import editar from "../imagens/editar2.png";
import apagar from "../imagens/lixo2.png";
import { useAuth } from "../context/AuthContext";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import "../PainelProfessor.css";


export default function PainelProfessor() {
  const [alunos, setAlunos] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [anos, setAnos] = useState([]);
  const [professor, setProfessor] = useState(null);

  const [notasTurma, setNotasTurma] = useState([]);
  const [estatisticasTurma, setEstatisticasTurma] = useState({});

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [selectedCurso, setSelectedCurso] = useState("");
  const [selectedTurma, setSelectedTurma] = useState("");
  const [selectedPeriodo, setSelectedPeriodo] = useState("");
  const [selectedAno, setSelectedAno] = useState("");
  const [selectedClasse, setSelectedClasse] = useState("");
  const [selectedAluno, setSelectedAluno] = useState("");

  const [formNota, setFormNota] = useState({
    disciplina_id: "",
    trimestre: "1",
    MAC: "",
    NPP: "",
    NPT: "",
  });
  const [editandoNota, setEditandoNota] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const removerDuplicados = (arr) => {
    const mapa = new Map();
    arr.forEach((obj) => {
      const chave = `${obj.id}-${obj.nome}`;
      mapa.set(chave, obj);
    });
    return Array.from(mapa.values());
  };

  // ==============================
  // FETCH PLANOS LECTIVOS DO PROFESSOR
  // ==============================
  useEffect(() => {
    const fetchPlano = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/professores/me", config);
        const planos = res.data.planos_lectivos || [];
        setProfessor({ id: res.data.id, nome: res.data.nome });

        // Adiciona o curso_id em cada disciplina
        setDisciplinas(removerDuplicados(
          planos.map((p) => ({
            id: p.disciplina_id,
            nome: p.disciplina_nome,
            curso_id: p.curso_id
          }))
        ));

        setCursos(removerDuplicados(planos.map((p) => ({ id: p.curso_id, nome: p.curso_nome }))));
        setTurmas(removerDuplicados(planos.map((p) => ({ id: p.turma_id, nome: p.turma_nome }))));
        setClasses(removerDuplicados(planos.map((p) => ({ id: p.classe_id, nome: p.classe_nome }))));
        setPeriodos(removerDuplicados(planos.map((p) => ({ id: p.periodo_id, nome: p.periodo_nome }))));
        setAnos([...new Set(planos.map((p) => p.ano_lectivo))]);
      } catch (err) {
        console.error("Erro ao carregar planos lectivos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlano();
  }, []);

  // ==============================
  // FILTRAR ALUNOS
  // ==============================
  useEffect(() => {
    const fetchAlunos = async () => {
      if (!selectedCurso || !selectedTurma || !selectedClasse || !selectedPeriodo || !selectedAno) return;
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/alunos", {
          params: { curso_id: selectedCurso, turma_id: selectedTurma, classe_id: selectedClasse, periodo_id: selectedPeriodo, ano_lectivo: selectedAno },
          ...config,
        });
        setAlunos(res.data);
      } catch (err) {
        console.error("Erro ao carregar alunos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlunos();
  }, [selectedCurso, selectedTurma, selectedClasse, selectedPeriodo, selectedAno]);

  // ==============================
  // CARREGAR NOTAS DO ALUNO
  // ==============================
  useEffect(() => {
    if (selectedAluno && formNota.disciplina_id) {
      carregarNotas(selectedAluno, formNota.disciplina_id);
    } else {
      setNotas([]);
    }
  }, [selectedAluno, formNota.disciplina_id]);

  const carregarNotas = async (alunoId, disciplinaId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/notas/aluno/${alunoId}`, {
        params: { disciplina_id: disciplinaId },
        ...config
      });
      setNotas(res.data);
    } catch (err) {
      console.error("Erro ao carregar notas:", err);
    }
  };

  // ==============================
  // CARREGAR NOTAS DA TURMA
  // ==============================
  useEffect(() => {
    const fetchNotasTurma = async () => {
      if (!selectedCurso || !selectedTurma || !selectedClasse || !selectedPeriodo || !selectedAno || !formNota.disciplina_id) return;
      try {
        const res = await axios.get("http://localhost:5000/api/notas/turma", {
          params: { 
            curso_id: selectedCurso,
            turma_id: selectedTurma,
            classe_id: selectedClasse,
            periodo_id: selectedPeriodo,
            ano_lectivo: selectedAno,
            disciplina_id: formNota.disciplina_id
          },
          ...config,
        });
        setNotasTurma(res.data.alunos);
        setEstatisticasTurma(res.data.estatisticas);
      } catch (err) {
        console.error("Erro ao carregar notas da turma:", err);
      }
    };
    fetchNotasTurma();
  }, [selectedCurso, selectedTurma, selectedClasse, selectedPeriodo, selectedAno, formNota.disciplina_id, notas]);

  // ==============================
  // CALCULAR MÉDIA TRIMESTRAL
  // ==============================
  const calcularMT = () => {
    const { MAC, NPP, NPT } = formNota;
    return ((Number(MAC) || 0) + (Number(NPP) || 0) + (Number(NPT) || 0)) / 3;
  };

  // ==============================
  // HANDLE SUBMIT NOTA
  // ==============================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAluno) return alert("Selecione um aluno primeiro!");
    const payload = { ...formNota, aluno_id: selectedAluno, curso_id: selectedCurso, classe: selectedClasse, periodo_id: selectedPeriodo, ano_lectivo: selectedAno };
    try {
      if (editandoNota) {
        await axios.put(`http://localhost:5000/api/notas/${editandoNota.id}`, payload, config);
        alert("Nota atualizada com sucesso!");
      } else {
        await axios.post("http://localhost:5000/api/notas", payload, config);
        alert("Nota lançada com sucesso!");
      }
      await carregarNotas(selectedAluno, formNota.disciplina_id);
      setFormNota({ disciplina_id: "", trimestre: "1", MAC: "", NPP: "", NPT: "" });
      setEditandoNota(null);
    } catch (err) {
      console.error("Erro ao salvar nota:", err);
      alert("Erro ao salvar nota. Verifique o console.");
    }
  };

  const handleEdit = (nota) => {
    setFormNota({ disciplina_id: nota.disciplina_id, trimestre: nota.trimestre, MAC: nota.MAC ?? "", NPP: nota.NPP ?? "", NPT: nota.NPT ?? "" });
    setEditandoNota(nota);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir esta nota?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/notas/${id}`, config);
      await carregarNotas(selectedAluno, formNota.disciplina_id);
    } catch (err) {
      console.error("Erro ao excluir nota:", err);
    }
  };

  // ==============================
  // FILTRAR DISCIPLINAS PELO CURSO SELECIONADO
  // ==============================
  const disciplinasFiltradas = disciplinas.filter(d => d.curso_id == selectedCurso);

  // Reset disciplina selecionada quando muda o curso
  useEffect(() => {
    setFormNota({ ...formNota, disciplina_id: "" });
  }, [selectedCurso]);

  // ==============================
  // EXPORTAR PDF/EXCEL ALUNO/TURMA
  // ==============================
  const exportPDF = (titulo, data, colunas) => {
    const doc = new jsPDF();
    doc.text(titulo, 14, 15);
    doc.autoTable({
      startY: 20,
      head: [colunas],
      body: data.map(row => colunas.map(col => row[col] ?? "")),
    });
    doc.save(`${titulo}.pdf`);
  };

  const exportExcel = (titulo, data) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, titulo);
    XLSX.writeFile(wb, `${titulo}.xlsx`);
  };

  const exportPDFTurma = (titulo, alunos) => {
    const doc = new jsPDF();
    doc.text(titulo, 14, 15);
    const head = [["Nº", "Nome do Aluno", "MT1", "MT2", "MT3", "MFD / OBS"]];
    const body = alunos.map((a, index) => [
      index + 1,
      a.nome_completo,
      a.MT1 ?? "-",
      a.MT2 ?? "-",
      a.MT3 ?? "-",
      `${a.MFD ?? "-"} / ${a.OBS ?? "-"}`
    ]);
    doc.autoTable({ startY: 20, head, body });
    doc.save(`${titulo}.pdf`);
  };

  const exportExcelTurma = (titulo, alunos) => {
    const dados = alunos.map((a, index) => ({
      "Nº": index + 1,
      "Nome do Aluno": a.nome_completo,
      "MT1": a.MT1 ?? "",
      "MT2": a.MT2 ?? "",
      "MT3": a.MT3 ?? "",
      "MFD / OBS": `${a.MFD ?? ""} / ${a.OBS ?? ""}`
    }));
    const ws = XLSX.utils.json_to_sheet(dados);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, titulo);
    XLSX.writeFile(wb, `${titulo}.xlsx`);
  };

  if (loading) return <div className="p-6 text-center text-lg font-semibold">⏳ Carregando dados do professor...</div>;

  return (
    <div className="painel">
      {/* Cabeçalho */}
      <nav style={{ display: "flex", gap: "1rem", marginBottom: "1rem", backgroundColor: "lightgray", padding: "10px" }} className="cabecalho">
        <h2 className="text-2xl font-bold mb-4">
          <img src={estudo} alt="estudo" style={{ width: "40px", height: "40px", marginBottom: "auto" }} /> 
          Painel do Professor
        </h2>
        <button onClick={handleLogout} style={{marginLeft: "auto", backgroundColor: "#eafbe9",border: "none",padding: "3px 6px",borderRadius: "6px",cursor: "pointer"}}>
          <img src={sair} alt="sair1" style={{ width: "25px", height: "25px", marginBottom: "auto" }} />
        </button>
      </nav>

      {/* Filtros */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "1rem" }} className="filtros">
        <Filtro label="Curso" value={selectedCurso} setValue={setSelectedCurso} items={cursos} />
        <Filtro label="Turma" value={selectedTurma} setValue={setSelectedTurma} items={turmas} />
        <Filtro label="Classe" value={selectedClasse} setValue={setSelectedClasse} items={classes} />
        <Filtro label="Período" value={selectedPeriodo} setValue={setSelectedPeriodo} items={periodos} />
        <Filtro label="Ano Letivo" value={selectedAno} setValue={setSelectedAno} items={anos.map(a => ({ id: a, nome: a }))} />
      </div>

      {/* Selecionar Aluno */}
      <div className="formulario">
        <div className="full">
          <label className="block font-medium mb-1">Selecionar Aluno</label>
          <select value={selectedAluno} onChange={(e) => setSelectedAluno(e.target.value)} className="border rounded p-2 w-full">
            <option value="">-- Escolha um aluno --</option>
            {alunos.map(a => <option key={`aluno-${a.id}`} value={a.id}>{a.nome_completo}</option>)}
          </select>
        </div>

        {selectedAluno && (
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block mb-1">Disciplina</label>
              <select value={formNota.disciplina_id} onChange={(e) => setFormNota({ ...formNota, disciplina_id: e.target.value })} className="border p-2 w-full">
                <option value="">-- Selecione --</option>
                {disciplinasFiltradas.map(d => <option key={`${d.id}-${d.nome}`} value={d.id}>{d.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1">Trimestre</label>
              <select value={formNota.trimestre} onChange={(e) => setFormNota({ ...formNota, trimestre: e.target.value })} className="border p-2 w-full">
                <option value="1">1º</option>
                <option value="2">2º</option>
                <option value="3">3º</option>
              </select>
            </div>
            <input type="number" placeholder="MAC" value={formNota.MAC} onChange={(e) => setFormNota({ ...formNota, MAC: e.target.value })} className="border p-2" />
            <input type="number" placeholder="NPP" value={formNota.NPP} onChange={(e) => setFormNota({ ...formNota, NPP: e.target.value })} className="border p-2" />
            <input type="number" placeholder="NPT" value={formNota.NPT} onChange={(e) => setFormNota({ ...formNota, NPT: e.target.value })} className="border p-2" />
            <div className="col-span-2 text-sm text-gray-600">
              Média Trimestral (preview): <b>{calcularMT().toFixed(1)}</b>
            </div>
            <button type="submit" className="col-span-2 bg-blue-500 text-white py-2 rounded">
              {editandoNota ? "💾 Atualizar Nota" : "➕ Lançar Nota"}
            </button>
          </form>
        )}

        {selectedAluno && notas.length > 0 && (
  <div className="formulario" style={{display:"block", border:"none"}}>
    <TabelaNotas notas={notas} handleEdit={handleEdit} handleDelete={handleDelete} />
  </div>
)}

      </div>

      <div className="formulario">
        {notasTurma.length > 0 && (
          <>
            <div className="formulario" style={{display:"block", marginTop:"20px"}}>
              <TabelaNotasTurma alunos={notasTurma} />
              <div className="formulario">
                <button onClick={() => exportPDFTurma("Notas da Turma", notasTurma)} className="px-2 py-1 bg-gray-700 text-white rounded">PDF</button>
                <button onClick={() => exportExcelTurma("Notas da Turma", notasTurma)} className="px-2 py-1 bg-green-600 text-white rounded">Excel</button>
              </div>
            </div>
            <div className="formulario" style={{display:"block", marginTop:"20px"}}>
              <TabelaEstatisticas estatisticas={estatisticasTurma} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ==============================
// COMPONENTES AUXILIARES
// ==============================
function Filtro({ label, value, setValue, items }) {
  return (
    <div>
      <label className="block mb-1 font-medium">{label}</label>
      <select value={value} onChange={(e) => setValue(e.target.value)} className="border rounded p-2 w-full">
        <option value="">Todos</option>
        {items.map(i => <option key={`${i.id}-${i.nome}`} value={i.id || i.nome}>{i.nome}</option>)}
      </select>
    </div>
  );
}

function TabelaNotas({ notas, handleEdit, handleDelete }) {
  return (
    <div>
      <table className="table-auto border-collapse border w-full" style={{borderRadius:"0.5rem"}}>
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Disciplina</th>
            <th className="border p-2">Trimestre</th>
            <th className="border p-2">MAC</th>
            <th className="border p-2">NPP</th>
            <th className="border p-2">NPT</th>
            <th className="border p-2">MT</th>
            <th className="border p-2">Ações</th>
          </tr>
        </thead>
        <tbody>
          {notas.map(n => (
            <tr key={`nota-${n.id}`}>
              <td className="border p-2">{n.disciplina}</td>
              <td className="border p-2">{n.trimestre}º</td>
              <td className="border p-2">{n.MAC ?? "-"}</td>
              <td className="border p-2">{n.NPP ?? "-"}</td>
              <td className="border p-2">{n.NPT ?? "-"}</td>
              <td className="border p-2">{n.MT ?? "-"}</td>
              <td className="border p-2 space-x-2" style={{ display:"flex" }}>
                <button onClick={() => handleEdit(n)} className="px-2 py-1 bg-yellow-400 text-white rounded">
                  <img src={editar} alt="editar1" style={{ width: "25px", height: "25px", marginBottom: "auto" }} />
                </button>
                <button onClick={() => handleDelete(n.id)} className="px-2 py-1 bg-red-500 text-white rounded">
                  <img src={apagar} alt="apagar1" style={{ width: "25px", height: "25px", marginBottom: "auto", display:"flex" }} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabelaNotasTurma({ alunos }) {
  return (
    <div>
      <table className="table-auto border-collapse border w-full text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th rowSpan={2} className="border p-2">Nº</th>
            <th rowSpan={2} className="border p-2">Nome do Aluno</th>
            <th colSpan={4} className="border p-2">Disciplina / Notas</th>
          </tr>
          <tr className="bg-gray-100">
            <th className="border p-2">MT1</th>
            <th className="border p-2">MT2</th>
            <th className="border p-2">MT3</th>
            <th className="border p-2">MFD / OBS</th>
          </tr>
        </thead>
        <tbody>
          {alunos.map((a, index) => (
            <tr key={`aluno-turma-${a.aluno_id}`}>
              <td className="border p-2 text-center">{index + 1}</td>
              <td className="border p-2">{a.nome_completo}</td>
              <td className="border p-2 text-center">{a.MT1 ?? "-"}</td>
              <td className="border p-2 text-center">{a.MT2 ?? "-"}</td>
              <td className="border p-2 text-center">{a.MT3 ?? "-"}</td>
              <td className="border p-2 text-center">{a.MFD} / {a.OBS}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabelaEstatisticas({ estatisticas }) {
  if (!estatisticas) return null;
  const { total, totalTransita, totalNaoTransita, masculinoTransita, femininoTransita, masculinoNaoTransita, femininoNaoTransita } = estatisticas;
  
  return (
    <div>
      <table className="table-auto border-collapse border w-full text-sm">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Categoria</th>
            <th className="border p-2">Transita</th>
            <th className="border p-2">Não Transita</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border p-2 font-semibold">Total</td>
            <td className="border p-2 text-center">{totalTransita} ({((totalTransita/total)*100).toFixed(1)}%)</td>
            <td className="border p-2 text-center">{totalNaoTransita} ({((totalNaoTransita/total)*100).toFixed(1)}%)</td>
          </tr>
          <tr>
            <td className="border p-2 font-semibold">Masculino</td>
            <td className="border p-2 text-center">{masculinoTransita}</td>
            <td className="border p-2 text-center">{masculinoNaoTransita}</td>
          </tr>
          <tr>
            <td className="border p-2 font-semibold">Feminino</td>
            <td className="border p-2 text-center">{femininoTransita}</td>
            <td className="border p-2 text-center">{femininoNaoTransita}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
