import React from "react";
import { useEffect, useState } from "react";
import axios from "axios";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend
} from "recharts";
import {useNavigate} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../PainelProfessor.css";
import sair from "../imagens/sair1.png"; // caminho relativo correto


const COLORS = ["#2196F3", "#4CAF50", "#FF9800", "#F44336", "#9C27B0"];

export default function PainelDirecao() {

   const { logout } = useAuth();
  const navigate = useNavigate();

  // ✅ função de logout definida
  const handleLogout = () => {
    logout();            // limpa o contexto/autenticação
    navigate("/login");  // redireciona para a tela de login
  };

  // Exportar Alunos em PDF
const exportAlunosPDF = () => {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Relatório de Alunos", 14, 20);
    doc.setFontSize(12);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Total de Alunos: ${alunosTotal}`, 14, 40);
    doc.text("Resumo por Turma:", 14, 55);

    let y = 65;
    alunosData.forEach((item) => {
      doc.text(`${item.turma}: ${item.total} alunos`, 14, y);
      y += 8;
    });

    doc.save("Relatorio_Alunos.pdf");
  });
};

// Exportar Alunos em Excel
const exportAlunosExcel = async () => {
  const XLSX = await import("xlsx");
  const dados = alunosData.map((a) => ({
    Turma: a.turma,
    Total: a.total,
  }));
  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Alunos");
  XLSX.writeFile(wb, "Relatorio_Alunos.xlsx");
};


// Exportar Pagamentos em PDF
const exportPagamentosPDF = () => {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Relatório de Pagamentos", 14, 20);
    doc.setFontSize(12);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Total Valor: ${fmt(pagamentosTotais.total_valor)} Kz`, 14, 40);
    doc.text(`Total Pago: ${fmt(pagamentosTotais.total_pago)} Kz`, 14, 50);
    doc.text(`Total Pendente: ${fmt(pagamentosTotais.total_pendente)} Kz`, 14, 60);
    doc.text("Resumo por Tipo de Pagamento:", 14, 75);

    let y = 85;
    pagamentosData.forEach((item) => {
      doc.text(`${item.name}: ${fmt(item.value)} Kz`, 14, y);
      y += 8;
    });

    doc.save("Relatorio_Pagamentos.pdf");
  });
};

// Exportar Pagamentos em Excel
const exportPagamentosExcel = async () => {
  const XLSX = await import("xlsx");
  const dados = pagamentosData.map((p) => ({
    Tipo: p.name,
    Valor: p.value,
  }));
  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pagamentos");
  XLSX.writeFile(wb, "Relatorio_Pagamentos.xlsx");
};


// Exportar Professores em Excel
const exportProfessoresExcel = async () => {
  const XLSX = await import("xlsx");
  const dados = professores.map((p) => ({
    Professor: p.professor_nome || p.nome_professor || p.professor,
    Disciplina: p.disciplina || p.disciplina_nome,
    Turma: p.turma || p.turma_nome,
    Curso: p.curso || p.curso_nome,
    Classe: p.classe || p.classe_nome,
    Período: p.periodo || p.periodo_nome,
    "Ano Lectivo": p.ano_lectivo || "",
  }));

  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Professores");
  XLSX.writeFile(wb, "Relatorio_Professores.xlsx");
};


// Exportar Pautas em Excel
const exportPautasExcel = async () => {
  const XLSX = await import("xlsx");

  // Monta as linhas de dados
  const dados = pautas.alunos.map((al) => {
    const row = {
      Aluno: al.nome_completo, // primeira coluna
    };

    // Notas por disciplina
    pautas.disciplinas.forEach((d) => {
      const nota = al.notasPorDisc[d.id] || {};
      row[`${d.id}_MT1`] = nota.MT1 ?? "-";
      row[`${d.id}_MT2`] = nota.MT2 ?? "-";
      row[`${d.id}_MT3`] = nota.MT3 ?? "-";
      row[`${d.id}_MFD`] =
        nota.MFD !== undefined && nota.MFD !== null
          ? Number(nota.MFD).toFixed(2)
          : "-";
    });

    // OBS - critério atualizado
    const mfds = Object.values(al.notasPorDisc)
      .map((d) => Number(d.MFD))
      .filter((v) => !isNaN(v));

    // ✅ Transita se TODAS as MFD forem >= 10
    const passa = mfds.length > 0 && mfds.every((mfd) => mfd >= 10);
    row["OBS"] = mfds.length === 0 ? "-" : passa ? "Transita" : "Não transita";

    return row;
  });

  // Cria a planilha com cabeçalhos na ordem correta
  const headers = [
    "Aluno",
    ...pautas.disciplinas.flatMap((d) => [
      `${d.id}_MT1`,
      `${d.id}_MT2`,
      `${d.id}_MT3`,
      `${d.id}_MFD`,
    ]),
    "OBS",
  ];
  const ws = XLSX.utils.json_to_sheet([], { header: headers });

  // Mesclagens: Aluno e OBS
  ws["A1"].v = "Aluno";
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } }, // Aluno
    { s: { r: 0, c: headers.length - 1 }, e: { r: 1, c: headers.length - 1 } }, // OBS
  ];

  // Cabeçalhos das disciplinas
  let col = 1; // coluna B
  pautas.disciplinas.forEach((d) => {
    ws[XLSX.utils.encode_cell({ r: 0, c: col })] = { v: d.nome };
    ws["!merges"].push({
      s: { r: 0, c: col },
      e: { r: 0, c: col + 3 },
    }); // mescla 4 colunas

    ws[XLSX.utils.encode_cell({ r: 1, c: col })] = { v: "MT1" };
    ws[XLSX.utils.encode_cell({ r: 1, c: col + 1 })] = { v: "MT2" };
    ws[XLSX.utils.encode_cell({ r: 1, c: col + 2 })] = { v: "MT3" };
    ws[XLSX.utils.encode_cell({ r: 1, c: col + 3 })] = { v: "MFD" };

    col += 4;
  });

  // Substitui o OBS da linha 2 (mesclado)
  ws[XLSX.utils.encode_cell({ r: 1, c: headers.length - 1 })] = { v: "" };

  // Adiciona os dados a partir da terceira linha
  XLSX.utils.sheet_add_json(ws, dados, { skipHeader: true, origin: 2 });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pautas");
  XLSX.writeFile(wb, "Relatorio_Pautas.xlsx");
};


// Exportar Resumo por Gênero em PDF
const exportResumoGeneroPDF = () => {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Resumo por Gênero", 14, 20);

    doc.setFontSize(12);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 14, 30);

    let y = 40;
    ["Masculino", "Feminino"].forEach(g => {
      const tg = resumoPauta.porGenero[g] || { transita: 0, naoTransita: 0 };
      const totalGenero = (tg.transita + tg.naoTransita) || 0;
      const transitaPerc = totalGenero ? ((tg.transita / totalGenero) * 100).toFixed(1) + "%" : "0%";
      const naoTransitaPerc = totalGenero ? ((tg.naoTransita / totalGenero) * 100).toFixed(1) + "%" : "0%";
      doc.text(`${g}: Transitam ${tg.transita} (${transitaPerc}), Não transitam ${tg.naoTransita} (${naoTransitaPerc})`, 14, y);
      y += 8;
    });

    doc.save("Resumo_Genero.pdf");
  });
};

// Exportar Resumo por Gênero em Excel
const exportResumoGeneroExcel = async () => {
  const XLSX = await import("xlsx");
  const dados = ["Masculino", "Feminino"].map(g => {
    const tg = resumoPauta.porGenero[g] || { transita: 0, naoTransita: 0 };
    const totalGenero = (tg.transita + tg.naoTransita) || 0;
    return {
      "Gênero": g,
      "Transitam (cardinal)": tg.transita,
      "Transitam (%)": totalGenero ? ((tg.transita / totalGenero) * 100).toFixed(1) + "%" : "0%",
      "Não transitam (cardinal)": tg.naoTransita,
      "Não transitam (%)": totalGenero ? ((tg.naoTransita / totalGenero) * 100).toFixed(1) + "%" : "0%"
    };
  });

  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Resumo por Gênero");
  XLSX.writeFile(wb, "Resumo_Genero.xlsx");
};

  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("alunos"); // alunos | pagamentos | pedagogia
  const [loading, setLoading] = useState(true);

  // --- ALUNOS ---
  const [alunos, setAlunos] = useState([]);
  const [alunosTotal, setAlunosTotal] = useState([]);
  

  const [filtrosAlunos, setFiltrosAlunos] = useState({
    turma_id: "",
    curso_id: "",
    classe_id: "",
    periodo_id: "",
    genero: "",
    ano_lectivo: "",
  });

  // --- OPÇÕES ---
  const [turmas, setTurmas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);

  // --- PAGAMENTOS ---
  const [pagamentos, setPagamentos] = useState([]);
  const [pagamentosTotais, setPagamentosTotais] = useState({
    total_valor: 0,
    total_pago: 0,
    total_pendente: 0,
  });
  const [filtrosPagamentos, setFiltrosPagamentos] = useState({
    tipo: "",
    estado: "",
    forma_de_pagamento: "",
    data_inicio: "",
    data_fim: "",
  });

  // --- PEDAGOGIA (sub-abas) ---
  const [pedSubTab, setPedSubTab] = useState("professores"); // "professores" | "pautas"
  const [professores, setProfessores] = useState([]); // plano_lectivo / professores
  const [pautas, setPautas] = useState({
    disciplinas: [], // [{id, nome}]
    alunos: [], // [{id, nome_completo, genero, notas: {disciplinaId: {1:{MAC,NPP,NPT,MT},2:...,3:...}} }]
  });
  const [resumoPauta, setResumoPauta] = useState({
    total: 0,
    transita: 0,
    naoTransita: 0,
    porGenero: { Masculino: { transita: 0, naoTransita: 0 }, Feminino: { transita: 0, naoTransita: 0 } },
  });

  // -------------------- FETCH RELATÓRIOS --------------------
  const fetchRelatorios = async () => {
    try {
      setLoading(true);

      // --- Alunos ---
      const alunosRes = await axios.get("http://localhost:5000/api/relatorios/alunos", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: filtrosAlunos,
      });
      setAlunos(alunosRes.data.porTurma || []);
      setAlunosTotal(Number(alunosRes.data.total) || 0);

      // --- Pagamentos ---
      const pagamentosRes = await axios.get("http://localhost:5000/api/relatorios/pagamentos", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: filtrosPagamentos,
      });
      setPagamentos(pagamentosRes.data.lista || []);
      setPagamentosTotais({
        total_valor: Number(pagamentosRes.data.total_valor) || 0,
        total_pago: Number(pagamentosRes.data.total_pago) || 0,
        total_pendente: Number(pagamentosRes.data.total_pendente) || 0,
      });

      // --- Pedagogia (professores + pautas) - só se usuário tiver permissão e quando a aba for acessada
      if (activeTab === "pedagogia") {
        await fetchPedagogiaDados();
      }
    } catch (err) {
      console.error("Erro ao carregar relatórios:", err);
    } finally {
      setLoading(false);
    }
  };

  // -------------------- FETCH OPÇÕES --------------------
  const fetchOpcoes = async () => {
    try {
      const [turmasRes, cursosRes, classesRes, periodosRes] = await Promise.all([
        axios.get("http://localhost:5000/api/turmas", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/cursos", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/classes", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/periodos", { headers: { Authorization: `Bearer ${user.token}` } }),
      ]);

      setTurmas(turmasRes.data || []);
      setCursos(cursosRes.data || []);
      setClasses(classesRes.data || []);
      setPeriodos(periodosRes.data || []);
    } catch (err) {
      console.error("Erro ao carregar opções:", err);
    }
  };

  useEffect(() => {
    fetchOpcoes();
    fetchRelatorios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // refetch geral quando filtros mudam; pedagogia tem fetch próprio para estruturar pautas/professores
  useEffect(() => {
    fetchRelatorios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtrosAlunos, filtrosPagamentos, activeTab]);

  // -------------------- PEDAGOGIA: buscar professores + pautas --------------------
  const fetchPedagogiaDados = async () => {
    try {
      setLoading(true);
      // Professores / plano_lectivo (filtrável)
      const profRes = await axios.get("http://localhost:5000/api/relatorios/pedagogia/professores", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: {
          turma_id: filtrosAlunos.turma_id,
          curso_id: filtrosAlunos.curso_id,
          classe_id: filtrosAlunos.classe_id,
          periodo_id: filtrosAlunos.periodo_id,
          ano_lectivo: filtrosAlunos.ano_lectivo,
        },
      });
      setProfessores(profRes.data || []);

      // Pautas - solicita ao backend a estrutura ideal. Se backend retornar registros de notas por trimestre, o frontend organiza.
      const pautasRes = await axios.get("http://localhost:5000/api/relatorios/pedagogia/pautas", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: {
          turma_id: filtrosAlunos.turma_id,
          curso_id: filtrosAlunos.curso_id,
          classe_id: filtrosAlunos.classe_id,
          periodo_id: filtrosAlunos.periodo_id,
          ano_lectivo: filtrosAlunos.ano_lectivo,
        },
      });

      // Esperamos que pautasRes.data tenha:
      // { disciplinas: [{id, nome}], notas: [{aluno_id, nome_completo, genero, disciplina_id, trimestre, MAC, NPP, NPT, MT}] }
      const payload = pautasRes.data || {};
      const disciplinas = payload.disciplinas || [];
      const notasFlat = payload.notas || []; // lista de notas cruas por trimestre

      // Montar estrutura por aluno e por disciplina -> notas por trimestre
      const alunosMap = new Map(); // key aluno_id -> { id, nome_completo, genero, notas: {discId: {1:{...},2:{...},3:{...}} } }
      for (const n of notasFlat) {
        const aid = n.aluno_id;
        if (!alunosMap.has(aid)) {
          alunosMap.set(aid, {
            id: aid,
            nome_completo: n.nome_completo || n.aluno_nome || "",
            genero: n.genero || "Masculino",
            notas: {},
          });
        }
        const alunoObj = alunosMap.get(aid);
        const discId = n.disciplina_id;
        if (!alunoObj.notas[discId]) alunoObj.notas[discId] = {};
        // garantir trimestre válido
        const tri = Number(n.trimestre) || 1;
        alunoObj.notas[discId][tri] = {
          MAC: Number(n.MAC) || 0,
          NPP: Number(n.NPP) || 0,
          NPT: Number(n.NPT) || 0,
          MT: Number(n.MT) || 0,
        };
      }

      // transformar map em array
      const alunosArr = Array.from(alunosMap.values());

      // calcular MFD por disciplina para cada aluno (média dos registros trimestrais: cada registro => (MAC+NPP+NPT+MT)/4 ; MFD = média dessas médias)
      function calcularMFDPorDisciplina(notasPorTri) {
        const entradas = Object.values(notasPorTri);
        if (!entradas.length) return null;
        const medias = entradas.map(e => (Number(e.MAC || 0) + Number(e.NPP || 0) + Number(e.NPT || 0) + Number(e.MT || 0)) / 4);
        const soma = medias.reduce((a, b) => a + b, 0);
        return soma / medias.length;
      }

      // montar pauta final com MFD e tri1/2/3 MTs (MT campo em cada tri)
      const alunosPauta = alunosArr.map(a => {
        const notasPorDisc = {};
        for (const disc of disciplinas) {
          const discId = disc.id;
          const triObj = a.notas[discId] || {};
          const MT1 = triObj[1]?.MT ?? null;
          const MT2 = triObj[2]?.MT ?? null;
          const MT3 = triObj[3]?.MT ?? null;
          const mfd = calcularMFDPorDisciplina(triObj);
          notasPorDisc[discId] = {
            MT1, MT2, MT3, MFD: mfd !== null ? Number(mfd.toFixed(2)) : null
          };
        }
        return { ...a, notasPorDisc };
      });

      // calcular resumo: transita se MFD >= 10 (se disciplina múltipla, consideramos transitar se média das disciplinas MFD >= 10)
     // Calcular resumo: transita apenas se TODAS as disciplinas tiverem MFD >= 10
let total = 0, transita = 0, naoTransita = 0;
const porGenero = {
  Masculino: { transita: 0, naoTransita: 0 },
  Feminino: { transita: 0, naoTransita: 0 },
};

for (const a of alunosPauta) {
  total++;
  const mfds = Object.values(a.notasPorDisc)
    .map((d) => Number(d.MFD))
    .filter((v) => !isNaN(v));

  // ✅ O aluno só transita se não houver nenhuma MFD abaixo de 10
  const passa = mfds.length > 0 && mfds.every((mfd) => mfd >= 10);

  if (passa) {
    transita++;
    porGenero[a.genero ?? "Masculino"].transita++;
  } else {
    naoTransita++;
    porGenero[a.genero ?? "Masculino"].naoTransita++;
  }
}


      setPautas({ disciplinas, alunos: alunosPauta });

      setResumoPauta({
        total,
        transita,
        naoTransita,
        porGenero,
      });

    } catch (err) {
      console.error("Erro ao carregar pedagogia:", err);
      setPautas({ disciplinas: [], alunos: [] });
      setProfessores([]);
      setResumoPauta({ total: 0, transita: 0, naoTransita: 0, porGenero: { Masculino: { transita: 0, naoTransita: 0 }, Feminino: { transita: 0, naoTransita: 0 } } });
    } finally {
      setLoading(false);
    }
  };

  // re-fetch pedagogia quando subtab mudar ou filtrosAlunos mudarem
  useEffect(() => {
    if (activeTab === "pedagogia") {
      fetchPedagogiaDados();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedSubTab, filtrosAlunos, activeTab]);

  // -------------------- HANDLERS --------------------
  const handleFiltroAlunoChange = (e) => {
    const { name, value } = e.target;
    setFiltrosAlunos(prev => ({ ...prev, [name]: value }));
  };

  const handleFiltroPagamentoChange = (e) => {
    const { name, value } = e.target;
    setFiltrosPagamentos(prev => ({ ...prev, [name]: value }));
  };

  // export simples das pautas (CSV/Excel)
  const exportPautaExcel = () => {
    // converte pautas para tabela plana: colunas dinâmicas por disciplina (MT1 MT2 MT3 MFD)
    const { disciplinas, alunos } = pautas;
    const header = ["Nº", "Nome do Aluno"];
    for (const d of disciplinas) {
      header.push(`${d.nome} - MT1`, `${d.nome} - MT2`, `${d.nome} - MT3`, `${d.nome} - MFD`);
    }
    header.push("OBS (Transita?)", "Gênero");

    const rows = alunos.map((al, idx) => {
      const r = [idx + 1, al.nome_completo];
      for (const d of disciplinas) {
        const nota = al.notasPorDisc[d.id] || {};
        r.push(nota.MT1 ?? "", nota.MT2 ?? "", nota.MT3 ?? "", nota.MFD ?? "");
      }
      const mfds = Object.values(al.notasPorDisc).map(x => x.MFD).filter(v => v !== null && !isNaN(v));
      const mediaAluno = mfds.length ? (mfds.reduce((s, x) => s + x, 0) / mfds.length) : null;
      const passa = mediaAluno !== null ? (mediaAluno >= 10) : false;
      r.push(passa ? "Transita" : "Não transita", al.genero ?? "");
      return r;
    });

    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pauta");
    XLSX.writeFile(wb, `Pauta_${filtrosAlunos.turma_id || "geral"}.xlsx`);
  };

  // -------------------- DADOS GRÁFICOS --------------------
  const alunosData = alunos.map((a) => ({ turma: a.turma, total: Number(a.total) }));
  const pagamentosData = [
    { name: "Total Valor", value: pagamentosTotais.total_valor },
    { name: "Total Pago", value: pagamentosTotais.total_pago },
    { name: "Total Pendente", value: pagamentosTotais.total_pendente },
  ];

  if (loading) return <p>Carregando relatórios...</p>;

  // util: format number safe
  const fmt = (v) => (v === null || v === undefined || isNaN(v) ? "-" : Number(v).toLocaleString("pt-AO", { minimumFractionDigits: 2 }));

  return (
    <div className="flex p-6 gap-6">
      {/* LATERAL */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", backgroundColor: "lightgray", padding: "10px" }} className="cabecalho">
        {["alunos", "pagamentos", "pedagogia"].map((tab) => (
          <button
            key={tab}
            className={`p-2 rounded ${activeTab === tab ? "bg-blue-600 text-white" : "hover:bg-gray-200"}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "alunos" ? "Alunos" : tab === "pagamentos" ? "Pagamentos" : "Pedagogia"} 
          </button>
        )) }  

        {activeTab === "pedagogia" && (
          <div className="mt-2 flex flex-col gap-2" style={{textAlign:"center"}}>
            <button className={`p-2 rounded ${pedSubTab === "professores" ? "bg-indigo-600 text-white" : "hover:bg-gray-200"}`} onClick={() => setPedSubTab("professores")} style={{ borderRadius: "8px", backgroundColor:"#eafbe9ab", color:"#000", border:"1px solid #ccc" }}>Professores</button>
            <button className={`p-2 rounded ${pedSubTab === "pautas" ? "bg-indigo-600 text-white" : "hover:bg-gray-200"}`} onClick={() => setPedSubTab("pautas")} style={{ borderRadius: "8px", backgroundColor:"#eafbe9ab", color:"#000", border:"1px solid #ccc" }}>Pautas</button>
          </div>
        )}

      <button onClick={handleLogout}style={{marginLeft: "auto", backgroundColor: "#eafbe9",border: "none",padding: "3px 6px",borderRadius: "6px",cursor: "pointer", }} ><img  src={sair}  alt="sair1" style={{  width: "25px",  height: "20px",  marginBottom: "auto", }} />  </button>

      </div>

      {/* CONTEÚDO */}
      <div className="flex-1">
        {/* ALUNOS */}
        {activeTab === "alunos" && (
          <div>
            <h2 className="text-2xl font-bold mb-4"> Relatório de Alunos</h2>

            <div className="filtros" style={{ display: "flex", gap: "10px", marginBottom: "1rem" }}>
              <select name="turma_id" value={filtrosAlunos.turma_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Turma</option>
                {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
              <select name="curso_id" value={filtrosAlunos.curso_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Curso</option>
                {cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <select name="classe_id" value={filtrosAlunos.classe_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Classe</option>
                {classes.map((cl) => <option key={cl.id} value={cl.id}>{cl.nome}</option>)}
              </select>
              <select name="periodo_id" value={filtrosAlunos.periodo_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Período</option>
                {periodos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              <select name="genero" value={filtrosAlunos.genero} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Gênero</option>
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
              </select>
              <input type="text" name="ano_lectivo" placeholder="Ano Lectivo" value={filtrosAlunos.ano_lectivo} onChange={handleFiltroAlunoChange} className="border p-2 rounded" />
            </div>

            <div className="text-2xl font-bold text-green-600">
            <div className="formulario">
                <h4>Total de Alunos {alunosTotal}</h4>
            </div>
            </div>

            <div className="formulario">
              <div className="formulario"> 
                <ResponsiveContainer width="100%" height={300}>
                <BarChart data={alunosData}>
                  <XAxis dataKey="turma" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#2196F3" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="formulario">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={alunosData} dataKey="total" nameKey="turma" cx="50%" cy="50%" outerRadius={100} label>
                    {alunosData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
    
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>
      <button
        onClick={exportAlunosPDF}
        style={{
          backgroundColor: "#d32f2f",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
          textAlign:"right"
        }}
      >
        📄 Exportar PDF
      </button>

      <button
        onClick={exportAlunosExcel}
        style={{
          backgroundColor: "#2e7d32",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        📊 Exportar Excel
      </button>
    </div>
          </div>
        )}

        {/* PAGAMENTOS */}
        {activeTab === "pagamentos" && (
          <div >
            <h2 className="text-2xl font-bold mb-4"> Relatório de Pagamentos</h2>

            <div className="filtros">
              <select name="tipo"value={filtrosPagamentos.tipo} onChange={handleFiltroPagamentoChange} className="border p-2 rounded">
                <option value="">Tipo</option>
                <option value="Matrícula">Matrícula</option>
                <option value="Mensalidade">Mensalidade</option>
                <option value="Bata">Bata</option>
                <option value="Túnica">Túnica</option>
                <option value="Confirmação">Confirmação</option>
              </select>

              <select name="estado" value={filtrosPagamentos.estado} onChange={handleFiltroPagamentoChange} className="border p-2 rounded">
                <option value="">Estado</option>
                <option value="regularizado">Regularizado</option>
                <option value="pendente">Pendente</option>
                <option value="em atraso">Em atraso</option>
              </select>

              <input type="date" name="data_inicio" value={filtrosPagamentos.data_inicio} onChange={handleFiltroPagamentoChange} className="border p-2 rounded" />
              <input type="date" name="data_fim" value={filtrosPagamentos.data_fim} onChange={handleFiltroPagamentoChange} className="border p-2 rounded" />
            </div>

            <div style={{display:"flex"}}>
              <div className="formulario"><h4>Total Valor</h4><p className="text-xl font-bold text-blue-600">{fmt(pagamentosTotais.total_valor)} Kz</p></div>
              <div className="formulario"><h4>Total Pago</h4><p className="text-xl font-bold text-green-600">{fmt(pagamentosTotais.total_pago)} Kz</p></div>
              <div className="formulario"><h4>Total Pendente</h4><p className="text-xl font-bold text-red-600">{fmt(pagamentosTotais.total_pendente)} Kz</p></div>
            </div>

            <div className="formulario">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pagamentosData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#2196F3" />
                </BarChart>
              </ResponsiveContainer>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pagamentosData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {pagamentosData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Botões de Exportação */}
    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>
      <button
        onClick={exportPagamentosPDF}
        style={{
          backgroundColor: "#d32f2f",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        📄 Exportar PDF
      </button>

      <button
        onClick={exportPagamentosExcel}
        style={{
          backgroundColor: "#2e7d32",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        📊 Exportar Excel
      </button>
    </div>
          </div>
        )}

        {/* PEDAGOGIA */}
        {activeTab === "pedagogia" && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Pedagogia</h2>

            {/* filtros comuns */}
            <div className="filtros">
              <select name="turma_id" value={filtrosAlunos.turma_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Turma</option>
                {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
              <select name="curso_id" value={filtrosAlunos.curso_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Curso</option>
                {cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <select name="classe_id" value={filtrosAlunos.classe_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Classe</option>
                {classes.map((cl) => <option key={cl.id} value={cl.id}>{cl.nome}</option>)}
              </select>
              <select name="periodo_id" value={filtrosAlunos.periodo_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Período</option>
                {periodos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              <input type="text" name="ano_lectivo" placeholder="Ano Lectivo" value={filtrosAlunos.ano_lectivo} onChange={handleFiltroAlunoChange} className="border p-2 rounded" />
            </div>

        

            {/* Professores */}
            {pedSubTab === "professores" && (
              <div>
                <h3 className="text-xl font-semibold mb-2">Professores</h3>
                <table className="tabela" style={{ border: "1px solid #ddd" }}>
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-2 border">Professor</th>
                      <th className="p-2 border">Disciplina</th>
                      <th className="p-2 border">Turma</th>
                      <th className="p-2 border">Curso</th>
                      <th className="p-2 border">Classe</th>
                      <th className="p-2 border">Período</th>
                      <th className="p-2 border">Ano Lectivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {professores.length === 0 && (
                      <tr><td className="p-2 border text-center" colSpan={7}>Nenhum registo</td></tr>
                    )}
                    {professores.map((pr, idx) => (
                      <tr key={idx}>
                        <td className="p-2 border">{pr.professor_nome || pr.nome_professor || pr.professor}</td>
                        <td className="p-2 border">{pr.disciplina || pr.disciplina_nome}</td>
                        <td className="p-2 border">{pr.turma || pr.turma_nome}</td>
                        <td className="p-2 border">{pr.curso || pr.curso_nome}</td>
                        <td className="p-2 border">{pr.classe || pr.classe_nome}</td>
                        <td className="p-2 border">{pr.periodo || pr.periodo_nome}</td>
                        <td className="p-2 border">{pr.ano_lectivo || ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* Botões de Exportação */}
    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>

      <button
        onClick={exportProfessoresExcel}
        style={{
          backgroundColor: "#2e7d32",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        📊 Exportar Excel
      </button>
    </div>
              </div>
            )}

            {/* Pautas */}
{pedSubTab === "pautas" && (
  <div>
    {/* cabeçalho com dois níveis */}
    <div style={{ overflowX: "auto" }}>
      <table className="tabela" style={{ border: "1px solid #333", minWidth: 900 }}>
        <thead>
          <tr>
            <th rowSpan={2} className="p-2 border">Nº</th>
            <th rowSpan={2} className="p-2 border">NOME DO ALUNO</th>

            {pautas.disciplinas.map((d) => (
              <th key={d.id} colSpan={4} className="p-2 border text-center">
                {d.nome}
              </th>
            ))}

            <th rowSpan={2} className="p-2 border">OBS</th>
          </tr>

          <tr>
            {pautas.disciplinas.map((d) => (
              <React.Fragment key={`sub-${d.id}`}>
                <th className="p-2 border">MT1</th>
                <th className="p-2 border">MT2</th>
                <th className="p-2 border">MT3</th>
                <th className="p-2 border">MFD</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>

        <tbody>
          {pautas.alunos.length === 0 && (
            <tr>
              <td
                className="p-2 border text-center"
                colSpan={2 + pautas.disciplinas.length * 4 + 1}
              >
                Sem alunos / notas
              </td>
            </tr>
          )}

          {pautas.alunos.map((al, idx) => {
            // Pegar todas as MFDs válidas do aluno
            const mfds = Object.values(al.notasPorDisc)
              .map((d) => Number(d.MFD))
              .filter((v) => !isNaN(v));

            // Critério de transição:
            // ✅ Transita se o aluno tiver todas as disciplinas com MFD >= 10
            // ❌ Não transita se qualquer uma for menor que 10
            const passa =
              mfds.length > 0 && mfds.every((mfd) => mfd >= 10);

            return (
              <tr key={al.id || idx}>
                <td className="p-2 border text-center">{idx + 1}</td>
                <td className="p-2 border">{al.nome_completo}</td>

                {pautas.disciplinas.map((d) => {
                  const nota = al.notasPorDisc[d.id] || {};
                  return (
                    <React.Fragment key={`${al.id}-${d.id}`}>
                      <td className="p-2 border text-center">{nota.MT1 ?? "-"}</td>
                      <td className="p-2 border text-center">{nota.MT2 ?? "-"}</td>
                      <td className="p-2 border text-center">{nota.MT3 ?? "-"}</td>
                      <td className="p-2 border text-center">
                        {nota.MFD !== null && nota.MFD !== undefined
                          ? Number(nota.MFD).toFixed(2)
                          : "-"}
                      </td>
                    </React.Fragment>
                  );
                })}

                <td
                  className={`p-2 border text-center font-semibold ${
                    passa ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {mfds.length === 0
                    ? "-"
                    : passa
                    ? "Transita"
                    : "Não transita"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
  
                   {/* Botões de Exportação */}
    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>

      <button
        onClick={exportPautasExcel}
        style={{
          backgroundColor: "#2e7d32",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        📊 Exportar Excel
      </button>
    </div>

                </div>

                {/* Resumo por baixo */}
                <div className="formulario">
                  
                  <div className="formulario" style={{display:"block"}}>
                    <div className="formulario">
                      <div>Total de Alunos</div>
                      <div className="text-2xl font-bold text-green-600">{resumoPauta.total}</div>
                    </div>
                    <div className="formulario" style={{display:"flex"}}>
                      <div>Transitam</div>
                      <div className="text-2xl font-bold text-green-600">{resumoPauta.transita}</div>
                      <div className="text-sm text-gray-600">{resumoPauta.total ? ((resumoPauta.transita / resumoPauta.total) * 100).toFixed(1) + "%" : "0%"}</div>
                    </div>
                    <div className="formulario" style={{display:"flex"}}>
                      <div>Não transitam</div>
                      <div className="text-2xl font-bold text-red-600">{resumoPauta.naoTransita}</div>
                      <div className="text-sm text-gray-600">{resumoPauta.total ? ((resumoPauta.naoTransita / resumoPauta.total) * 100).toFixed(1) + "%" : "0%"}</div>
                    </div>
                  </div>

                  <div >
                   
                    <table className="w-full mt-2 border-collapse" style={{ border: "1px solid #ddd", borderRadius:"0.5rem"}}>
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="p-2 border">Gênero</th>
                          <th className="p-2 border">Transitam (cardinal)</th>
                          <th className="p-2 border">Transitam (%)</th>
                          <th className="p-2 border">Não transitam (cardinal)</th>
                          <th className="p-2 border">Não transitam (%)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {["Masculino", "Feminino"].map(g => {
                          const tg = resumoPauta.porGenero[g] || { transita: 0, naoTransita: 0 };
                          const totalGenero = (tg.transita + tg.naoTransita) || 0;
                          return (
                            <tr key={g}>
                              <td className="p-2 border">{g}</td>
                              <td className="p-2 border">{tg.transita}</td>
                              <td className="p-2 border">{totalGenero ? ((tg.transita / totalGenero) * 100).toFixed(1) + "%" : "0%"}</td>
                              <td className="p-2 border">{tg.naoTransita}</td>
                              <td className="p-2 border">{totalGenero ? ((tg.naoTransita / totalGenero) * 100).toFixed(1) + "%" : "0%"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {/* Botões de Exportação */}
  <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>
    <button
      onClick={exportResumoGeneroPDF}
      style={{
        backgroundColor: "#d32f2f",
        color: "white",
        padding: "6px 12px",
        borderRadius: "6px",
        border: "none",
        cursor: "pointer",
      }}
    >
      📄 Exportar PDF
    </button>

    <button
      onClick={exportResumoGeneroExcel}
      style={{
        backgroundColor: "#2e7d32",
        color: "white",
        padding: "6px 12px",
        borderRadius: "6px",
        border: "none",
        cursor: "pointer",
      }}
    >
      📊 Exportar Excel
    </button>
  </div>

                  </div>
                </div>

              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
