import { useEffect, useState  } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Routes, Route, Link, useNavigate,Outlet } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import editar from "../imagens/editar2.png";
import apagar from "../imagens/lixo2.png";
import alunos from "../imagens/alunos.png";
import relatorios from "../imagens/relatorio2.png";
import pagamentos from "../imagens/pagamento1.png";
import sair from "../imagens/sair1.png";
import fatura from "../imagens/fatura.png";
import excel from "../imagens/Excel.png";
import "../PainelProfessor.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";



const COLORS = ["#4CAF50", "#FF9800", "#F44336", "#2196F3", "#9C27B0"];
/* ------------------------- ALUNOS ------------------------- */
function Alunos() {
  const { user } = useAuth();
  const [alunos, setAlunos] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);

  const [form, setForm] = useState({
    nome_completo: "",
    genero: "Masculino",
    numero_bi: "",
    filiacao: "",
    curso_id: "",
    classe_id: "",
    periodo_id: "",
    turma_id: "",
    ano_lectivo: "",
    contacto: "",
  });

  const [editandoId, setEditandoId] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
                

// exportação excel

const exportarExcel = () => {
  // Prepara os dados visíveis na tabela (os filtrados)
  const dadosExportar = alunosFiltrados.map((a) => ({
    ID: a.id,
    Nome: a.nome_completo,
    Gênero: a.genero,
    "Nº BI": a.numero_bi,
    Filiação: a.filiacao,
    Curso: a.curso,
    Classe: a.classe,
    Período: a.periodo,
    Turma: a.turma,
    "Ano Letivo": a.ano_lectivo,
    Contacto: a.contacto,
  }));

  // Cria a planilha
  const ws = XLSX.utils.json_to_sheet(dadosExportar);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Alunos");

  // Gera o arquivo e baixa
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(blob, "Alunos.xlsx");
};



  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);

  // Filtros
  const [filtros, setFiltros] = useState({
    nome: "",
    curso_id: "",
    turma_id: "",
    classe_id: "",
    periodo_id: "",
  });

  // Fetch de dados
  const fetchAlunos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/alunos", {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setAlunos(res.data);
    } catch (err) {
      console.error(err.response?.data?.msg || err.message);
    }
  };

  const fetchCursosTurmas = async () => {
    try {
      const [resCursos, resTurmas] = await Promise.all([
        axios.get("http://localhost:5000/api/cursos", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/turmas", { headers: { Authorization: `Bearer ${user.token}` } }),
      ]);
      setCursos(resCursos.data);
      setTurmas(resTurmas.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchClassesPeriodos = async () => {
    try {
      const [resClasses, resPeriodos] = await Promise.all([
        axios.get("http://localhost:5000/api/classes", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/periodos", { headers: { Authorization: `Bearer ${user.token}` } }),
      ]);
      setClasses(resClasses.data);
      setPeriodos(resPeriodos.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAlunos();
    fetchCursosTurmas();
    fetchClassesPeriodos();
  }, []);

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    // Verifica se todos os campos necessários foram preenchidos
    const { curso_id, turma_id, classe_id, periodo_id, ano_lectivo } = form;
    if (!curso_id || !turma_id || !classe_id || !periodo_id || !ano_lectivo) {
      alert("Por favor, preencha todos os campos antes de salvar!");
      return;
    }

    // Verifica o número de alunos existentes na mesma turma/curso/classe/período/ano
    const alunosMesmoGrupo = alunos.filter(
      (a) =>
        a.curso_id == curso_id &&
        a.turma_id == turma_id &&
        a.classe_id == classe_id &&
        a.periodo_id == periodo_id &&
        a.ano_lectivo == ano_lectivo
    );

    // Se estiver cadastrando (não editando)
    if (!editandoId && alunosMesmoGrupo.length >= 45) {
      alert("Limite máximo de 45 alunos atingido para esta turma!");
      return;
    }

    // Enviar para o backend normalmente
    if (editandoId) {
      await axios.put(`http://localhost:5000/api/alunos/${editandoId}`, form, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setEditandoId(null);
    } else {
      await axios.post("http://localhost:5000/api/alunos", form, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
    }

    // Resetar formulário
    setForm({
      nome_completo: "",
      genero: "Masculino",
      numero_bi: "",
      filiacao: "",
      curso_id: "",
      classe_id: "",
      periodo_id: "",
      turma_id: "",
      ano_lectivo: "",
      contacto: "",
    });
    setMostrarForm(false);
    fetchAlunos();
  } catch (err) {
    console.error(err.response?.data?.msg || err.message);
  }
};


  const handleEdit = (aluno) => {
    setForm({
      nome_completo: aluno.nome_completo,
      genero: aluno.genero,
      numero_bi: aluno.numero_bi,
      filiacao: aluno.filiacao,
      curso_id: aluno.curso_id,
      classe_id: aluno.classe_id,
      periodo_id: aluno.periodo_id,
      turma_id: aluno.turma_id,
      ano_lectivo: aluno.ano_lectivo,
      contacto: aluno.contacto,
    });
    setEditandoId(aluno.id);
    setMostrarForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir este aluno?")) {
      try {
        await axios.delete(`http://localhost:5000/api/alunos/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        fetchAlunos();
      } catch (err) {
        console.error(err.response?.data?.msg || err.message);
      }
    }
  };

  // Filtrar alunos
  const alunosFiltrados = alunos.filter((a) => {
    return (
      (filtros.nome === "" || a.nome_completo.toLowerCase().includes(filtros.nome.toLowerCase())) &&
      (filtros.curso_id === "" || a.curso_id == filtros.curso_id) &&
      (filtros.turma_id === "" || a.turma_id == filtros.turma_id) &&
      (filtros.classe_id === "" || a.classe_id == filtros.classe_id) &&
      (filtros.periodo_id === "" || a.periodo_id == filtros.periodo_id)
    );
  });

  // Paginação
  const totalPaginas = Math.ceil(alunosFiltrados.length / itensPorPagina);
  const indiceUltimo = paginaAtual * itensPorPagina;
  const indicePrimeiro = indiceUltimo - itensPorPagina;
  const alunosPaginados = alunosFiltrados.slice(indicePrimeiro, indiceUltimo);

  const mudarPagina = (novaPagina) => {
    if (novaPagina >= 1 && novaPagina <= totalPaginas) setPaginaAtual(novaPagina);
  };

  return (
    <div className="conteudo">
      {!mostrarForm && <button onClick={() => setMostrarForm(true)}>➕ Novo Aluno</button>}

      {mostrarForm && (
        <div className="form-bloco" style={{ marginBottom: "1rem" }}>
          <h3>{editandoId ? "Editar Aluno" : "Matricular Aluno"}</h3>
          <form onSubmit={handleSubmit} className="formulario">
            {/* Campos do formulário */}
            <input className="full" placeholder="Nome Completo" value={form.nome_completo} onChange={(e) => setForm({ ...form, nome_completo: e.target.value })} />
            <select value={form.genero} onChange={(e) => setForm({ ...form, genero: e.target.value })}>
              <option value="">Selecione Gênero</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
            </select>
            <input placeholder="Nº BI" value={form.numero_bi} onChange={(e) => setForm({ ...form, numero_bi: e.target.value })} />
            <input className="full" placeholder="Filiação" value={form.filiacao} onChange={(e) => setForm({ ...form, filiacao: e.target.value })} />
            <select value={form.curso_id} onChange={(e) => setForm({ ...form, curso_id: e.target.value })}>
              <option value="">Selecione Curso</option>
              {cursos.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
            </select>
            <select value={form.classe_id} onChange={(e) => setForm({ ...form, classe_id: e.target.value })}>
              <option value="">Selecione Classe</option>
              {classes.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
            </select>
            <select value={form.periodo_id} onChange={(e) => setForm({ ...form, periodo_id: e.target.value })}>
              <option value="">Selecione Período</option>
              {periodos.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
            </select>
            <select value={form.turma_id} onChange={(e) => setForm({ ...form, turma_id: e.target.value })}>
              <option value="">Selecione Turma</option>
              {turmas.map((t) => (<option key={t.id} value={t.id}>{t.nome}</option>))}
            </select>
            <input placeholder="Ano Lectivo" value={form.ano_lectivo} onChange={(e) => setForm({ ...form, ano_lectivo: e.target.value })} />
            <input placeholder="Contacto" value={form.contacto} onChange={(e) => setForm({ ...form, contacto: e.target.value })} />
            <div>
              <button type="submit" className="btn-salvar">{editandoId ? "Salvar Alterações" : "Salvar"}</button>
              <button type="button" className="btn-salvar" onClick={() => { setMostrarForm(false); setEditandoId(null); }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* Filtros */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "1rem" }} className="">
        <input label="Nome do aluno" placeholder="Pesquisar por nome" value={filtros.nome} onChange={(e) => setFiltros({ ...filtros, nome: e.target.value })} />
        <select value={filtros.curso_id} onChange={(e) => setFiltros({ ...filtros, curso_id: e.target.value })}>
          <option value="">Todos os Cursos</option>
          {cursos.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
        </select>
        <select value={filtros.turma_id} onChange={(e) => setFiltros({ ...filtros, turma_id: e.target.value })}>
          <option value="">Todas as Turmas</option>
          {turmas.map((t) => (<option key={t.id} value={t.id}>{t.nome}</option>))}
        </select>
        <select value={filtros.classe_id} onChange={(e) => setFiltros({ ...filtros, classe_id: e.target.value })}>
          <option value="">Todas as Classes</option>
          {classes.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
        </select>
        <select value={filtros.periodo_id} onChange={(e) => setFiltros({ ...filtros, periodo_id: e.target.value })}>
          <option value="">Todos os Períodos</option>
          {periodos.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
        </select>
      </div>

      {/* Tabela de Alunos */}
      <div className="tabela-container">
        <table border="1" className="tabela">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Gênero</th>
              <th>Nº BI</th>
              <th>Filiação</th>
              <th>Curso</th>
              <th>Classe</th>
              <th>Período</th>
              <th>Turma</th>
              <th>Letivo</th>
              <th>Contacto</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {alunosPaginados.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.nome_completo}</td>
                <td>{a.genero}</td>
                <td>{a.numero_bi}</td>
                <td>{a.filiacao}</td>
                <td>{a.curso}</td>
                <td>{a.classe}</td>
                <td>{a.periodo}</td>
                <td>{a.turma}</td>
                <td>{a.ano_lectivo}</td>
                <td>{a.contacto}</td>
                <td style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}>
                  <button onClick={() => handleEdit(a)} style={{backgroundColor: "transparent", boxShadow: "none"}}>
                    <img src={editar} alt="editar" style={{ width: "25px", height: "25px" }} />
                  </button>
                  <button onClick={() => handleDelete(a.id)} style={{backgroundColor: "transparent", boxShadow: "none"}}>
                    <img src={apagar} alt="apagar" style={{ width: "25px", height: "25px" }} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div   className="formulario" style={{ display:"flex"}}  >
       <div style={{ display:"flex",}} > 
      <button  onClick={() => mudarPagina(paginaAtual - 1)} disabled={paginaAtual === 1}>◀Anterior</button>

        {[...Array(totalPaginas)].map((_, i) => {
          const numeroPagina = i + 1;
          return (
            <button  
              key={i}
              onClick={() => mudarPagina(numeroPagina)}
              style={{
                fontWeight: numeroPagina === paginaAtual ? "bold" : "normal"}}
            >
              {numeroPagina}
            </button>
          );
        })}

        <button   onClick={() => mudarPagina(paginaAtual + 1)} disabled={paginaAtual === totalPaginas || totalPaginas === 0}>Próxima▶</button>

        <div   style={{marginTop:"10px", display:"flex", justifyContent:"center", alignItems:"center", gap:"10px"}} >
        <select
          value={itensPorPagina}
          onChange={(e) => {
            setItensPorPagina(Number(e.target.value));
            setPaginaAtual(1);
          }}
          style={{ marginLeft: "10px" }}
        >
          
          <option value={10}>10 por página</option>
          <option value={20}>20 por página</option>
          <option value={30}>30 por página</option>
          <option value={40}>40 por página</option>
        </select>
       
        <span style={{ marginLeft: "10px" }}>Registros:{alunosFiltrados.length}</span>

        <button onClick={exportarExcel} ><img src={excel} alt="excel" style={{ width: "25px", height: "25px" }} />Excel</button>
       
       </div>
       </div>
      </div>
    </div>
  );
}


/* ------------------------- PAGAMENTOS ------------------------- */
function Pagamentos() {
  const { user } = useAuth();
  const [alunos, setAlunos] = useState([]);
  const [pagamentos, setPagamentos] = useState([]);
  const [cursos, setCursos] = useState([]);

  const [formPag, setFormPag] = useState({
    tipo: "",
    aluno_id: "",
    valor: "",
    mes: "",
    pago: "",
    estado: "pendente",
    forma_de_pagamento: "tpa",
  });

  const [editandoId, setEditandoId] = useState(null);
  const [mostrarFormPag, setMostrarFormPag] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);
  const [filtros, setFiltros] = useState({
    aluno: "",
    tipo: "",
    mes: "",
    estado: "",
    bi: "",
    dataInicio: "",
    dataFim: "",
  });

  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  /* ------------------ FETCH DATA ------------------ */
  const fetchAlunos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/alunos", { headers: { Authorization: `Bearer ${user.token}` } });
      setAlunos(res.data);
    } catch (err) { console.error("Erro ao carregar alunos:", err); }
  };

  const fetchCursos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/cursos", { headers: { Authorization: `Bearer ${user.token}` } });
      setCursos(res.data);
    } catch (err) { console.error("Erro ao carregar cursos:", err); }
  };

  const fetchPagamentos = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/pagamentos", { headers: { Authorization: `Bearer ${user.token}` } });
      setPagamentos(res.data);
    } catch (err) { console.error("Erro ao carregar pagamentos:", err); }
  };

  useEffect(() => {
    fetchAlunos();
    fetchCursos();
    fetchPagamentos();
  }, []);

  /* ------------------ ESTADO AUTOMÁTICO ------------------ */
  useEffect(() => {
    const valorNum = parseFloat(formPag.valor) || 0;
    const pagoNum = parseFloat(formPag.pago) || 0;

    let novoEstado = "pendente";
    if (valorNum > 0 && pagoNum >= valorNum) novoEstado = "regularizado";
    else if (valorNum > 0 && pagoNum < valorNum && formPag.tipo === "Mensalidade" && formPag.mes) {
      const mesAtual = new Date().getMonth();
      const mesPag = meses.indexOf(formPag.mes);
      if (mesPag < mesAtual) novoEstado = "em atraso";
    }
    setFormPag(prev => ({ ...prev, estado: novoEstado }));
  }, [formPag.valor, formPag.pago, formPag.tipo, formPag.mes]);

  /* ------------------ VALOR AUTOMÁTICO ------------------ */
  useEffect(() => {
    if (!formPag.tipo || !formPag.aluno_id) return;

    const alunoSelecionado = alunos.find(a => a.id === parseInt(formPag.aluno_id));
    if (!alunoSelecionado) return;

    const cursoAluno = cursos.find(c => c.id === alunoSelecionado.curso_id);
    const area = cursoAluno?.area?.trim() || "";

    let valor = 0;
    switch(formPag.tipo){
      case "Matrícula": valor = 9500; break;
      case "Mensalidade": valor = (area==="Saúde") ? 15000 : 13500; break;
      case "Bata": valor = 21500; break;
      case "Túnica": valor = 28500; break;
      case "Confirmação": valor = 12500; break;
      case "Cartão de propina":
      case "Cartão de estudante": valor = 3500; break;
      case "Folhas de prova": valor = 150; break;
      case "Exames práticos": valor = 2000; break;
      default: valor = 0;
    }

    setFormPag(prev => ({
      ...prev,
      valor: valor.toFixed(2),
      mes: formPag.tipo === "Mensalidade" ? prev.mes : "N/D"
    }));
  }, [formPag.tipo, formPag.aluno_id, alunos, cursos]);

  /* ------------------ GERAR FATURA PDF (ESPACAMENTO AJUSTADO) ------------------ */
const gerarFaturaPDF = (p) => {
  const aluno = alunos.find(a => a.id === parseInt(p.aluno_id)) || {};
  
  // Configuração de página (58mm de largura)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [58, 210]
  });

  let y = 10;
  const linha = (texto, x = 4, inc = 6, bold = false) => {
    if (bold) doc.setFont("helvetica", "bold");
    else doc.setFont("helvetica", "normal");
    doc.text(texto, x, y);
    y += inc;
  };

  // 🔹 Cabeçalho institucional
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Instituto Médio Técnico Privado", 29, y, { align: "center" });
  y += 5;
  doc.text("de Saúde e Politécnico Esperança", 29, y, { align: "center" });
  y += 5;
  doc.text("da Sabedoria Ruseth", 29, y, { align: "center" });
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.text("NIF: 5000996394", 29, y, { align: "center" });
  y += 5;
  doc.text("Av. 21 de Janeiro – Morro Bento, Luanda", 29, y, { align: "center" });

  // 🔹 Linha separadora
  y += 6;
  doc.setLineWidth(0.3);
  doc.line(4, y, 54, y);
  y += 6;

  // 🔹 Título
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("FATURA DE PAGAMENTO", 29, y, { align: "center" });
  y += 8;

  // 🔹 Dados da fatura (com espaçamento confortável)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  linha(`Aluno: ${aluno.nome_completo || p.aluno}`);
  linha(`Nº BI: ${aluno.numero_bi || p.numero_bi || "-"}`);
  linha(`Tipo: ${p.tipo}`);
  linha(`Mês: ${p.mes || "N/D"}`);
  linha(`Valor Total: ${Number(p.valor).toLocaleString()} Kz`);
  linha(`Valor Pago: ${Number(p.pago).toLocaleString()} Kz`);
  linha(`Forma de Pagamento: ${p.forma_de_pagamento}`);
  linha(`Estado: ${p.estado}`);
  linha(`Data/Hora: ${new Date(p.data_hora_pagamento).toLocaleString()}`);

  // 🔹 Linha e rodapé
  y += 6;
  doc.line(4, y, 54, y);
  y += 6;
  doc.setFontSize(7);
  linha("Assinatura e carimbo");
  linha("__________________________");
  y += 2;
  doc.text("Documento gerado automaticamente pelo SIGE Ruseth", 29, y + 4, { align: "center" });

  // 🔹 Salvar o PDF
  doc.save(
    `Fatura_${aluno.nome_completo || p.aluno}_${new Date().toISOString().slice(0, 10)}.pdf`
  );
};


  /* ------------------ SUBMIT ------------------ */
  const handleSubmitPag = async (e) => {
    e.preventDefault();
    try{
      const payload = {...formPag, mes: formPag.tipo==="Mensalidade"?formPag.mes:"N/D"};
      if(editandoId){
        await axios.put(`http://localhost:5000/api/pagamentos/${editandoId}`, payload, { headers:{Authorization:`Bearer ${user.token}`}});
      } else {
        await axios.post("http://localhost:5000/api/pagamentos", payload, { headers:{Authorization:`Bearer ${user.token}`}});
        gerarFaturaPDF({...payload, aluno: alunos.find(a=>a.id===parseInt(payload.aluno_id))?.nome_completo || ""});
      }
      setFormPag({ tipo:"", aluno_id:"", valor:"", mes:"", pago:"", estado:"pendente", forma_de_pagamento:"tpa" });
      setMostrarFormPag(false);
      setEditandoId(null);
      fetchPagamentos();
    } catch(err){
      alert(err.response?.data?.erro || "Erro ao salvar pagamento");
      console.error("Erro ao salvar pagamento:", err);
    }
  };

  /* ------------------ EDITAR / EXCLUIR ------------------ */
  const handleEditPag = (p) => {
    setFormPag({ tipo: p.tipo, aluno_id: p.aluno_id, valor: p.valor, mes: p.mes, pago: p.pago, estado: p.estado, forma_de_pagamento: p.forma_de_pagamento || "tpa" });
    setEditandoId(p.id);
    setMostrarFormPag(true);
  };

  const handleDeletePag = async (id) => {
    if(window.confirm("Tem certeza que deseja excluir este pagamento?")){
      try{
        await axios.delete(`http://localhost:5000/api/pagamentos/${id}`, { headers:{Authorization:`Bearer ${user.token}`}});
        fetchPagamentos();
      } catch(err){ console.error("Erro ao excluir pagamento:", err); }
    }
  };

  /* ------------------ FILTROS ------------------ */
  const pagamentosFiltrados = pagamentos.filter((p) => {
    const dataPagamento = new Date(p.data_hora_pagamento);
    const condDataInicio = filtros.dataInicio? dataPagamento >= new Date(filtros.dataInicio) : true;
    const condDataFim = filtros.dataFim? dataPagamento <= new Date(filtros.dataFim) : true;
    return (
      (filtros.aluno === "" || p.aluno?.toLowerCase().includes(filtros.aluno.toLowerCase())) &&
      (filtros.tipo === "" || p.tipo === filtros.tipo) &&
      (filtros.mes === "" || p.mes?.toLowerCase().includes(filtros.mes.toLowerCase())) &&
      (filtros.estado === "" || p.estado === filtros.estado) &&
      (filtros.bi === "" || p.numero_bi?.toLowerCase().includes(filtros.bi.toLowerCase())) &&
      condDataInicio && condDataFim
    );
  });

  /* ------------------ EXPORTAR EXCEL ------------------ */
  const exportarPagamentos = () => {
    if (pagamentosFiltrados.length === 0) { alert("Não há dados para exportar."); return; }
    const dadosExport = pagamentosFiltrados.map((p) => ({
      ID: p.id,
      Aluno: p.aluno,
      Contacto: p.telefone || "—",
      "Nº BI": p.numero_bi || "—",
      Tipo: p.tipo,
      Valor: p.valor,
      Mês: p.mes,
      Pago: p.pago,
      Estado: p.estado,
      "Forma de Pagamento": p.forma_de_pagamento,
      "Data/Hora": new Date(p.data_hora_pagamento).toLocaleString(),
    }));
    const worksheet = XLSX.utils.json_to_sheet(dadosExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pagamentos");
    const excelBuffer = XLSX.write(workbook, { bookType:"xlsx", type:"array" });
    const blob = new Blob([excelBuffer], { type:"application/octet-stream" });
    saveAs(blob, `pagamentos_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  /* ------------------ PAGINAÇÃO ------------------ */
  const totalPaginas = Math.ceil(pagamentosFiltrados.length / itensPorPagina);
  const indiceUltimo = paginaAtual * itensPorPagina;
  const indicePrimeiro = indiceUltimo - itensPorPagina;
  const pagamentosPaginados = pagamentosFiltrados.slice(indicePrimeiro, indiceUltimo);
  const mudarPagina = (novaPagina) => { if(novaPagina>=1 && novaPagina<=totalPaginas) setPaginaAtual(novaPagina); };

  /* ------------------ RENDER ------------------ */
  return (
    <div className="conteudo">
      {!mostrarFormPag && <button onClick={() => setMostrarFormPag(true)}>➕ Novo Pagamento</button>}
      {mostrarFormPag && (
        <div className="form-bloco" style={{ marginBottom:"1rem" }}>
          <h3>{editandoId ? "Editar Pagamento" : "Registrar Pagamento"}</h3>
          <form onSubmit={handleSubmitPag} className="formulario">
            <select value={formPag.aluno_id} onChange={e=>setFormPag({...formPag, aluno_id:e.target.value})} required>
              <option value="">Selecione o Aluno</option>
              {alunos.map(a=><option key={a.id} value={a.id}>{a.nome_completo}</option>)}
            </select>
            <select value={formPag.tipo} onChange={e=>setFormPag({...formPag, tipo:e.target.value})} required>
              <option value="">Selecione Tipo</option>
              {["Matrícula","Mensalidade","Bata","Túnica","Confirmação","Cartão de propina","Cartão de estudante","Folhas de prova","Exames práticos"].map(t=><option key={t} value={t}>{t}</option>)}
            </select>
            <input type="number" placeholder="Valor" value={formPag.valor} readOnly style={{ backgroundColor:"#f0f0f0" }} />
            {formPag.tipo==="Mensalidade" && <select value={formPag.mes} onChange={e=>setFormPag({...formPag, mes:e.target.value})} required>
              <option value="">Selecione o mês</option>
              {meses.map(m=><option key={m} value={m}>{m}</option>)}
            </select>}
            <input type="number" placeholder="Pago" value={formPag.pago} onChange={e=>setFormPag({...formPag, pago:e.target.value})} />
            <input type="text" readOnly value={formPag.estado} style={{
              backgroundColor: formPag.estado==="regularizado"?"#d4edda":formPag.estado==="pendente"?"#fff3cd":"#f8d7da",
              color: formPag.estado==="regularizado"?"#155724":formPag.estado==="pendente"?"#856404":"#721c24",
              fontWeight:"bold", textAlign:"center"
            }} />
            <select value={formPag.forma_de_pagamento} onChange={e=>setFormPag({...formPag, forma_de_pagamento:e.target.value})} required>
              <option value="tpa">TPA</option>
              <option value="transferência IBAN">Transferência IBAN</option>
              <option value="express">Express</option>
            </select>
            <div>
              <button type="submit" className="btn-salvar">{editandoId ? "Salvar Alterações" : "Pagar"}</button>
              <button type="button" onClick={()=>{setMostrarFormPag(false); setEditandoId(null)}} className="btn-salvar">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* ---------- FILTROS ---------- */}
      <div style={{ display:"flex", gap:"10px", marginBottom:"1rem"}} className="">
    
       <input  placeholder="Pesquisar aluno" value={filtros.aluno} onChange={e=>setFiltros({...filtros, aluno:e.target.value})} />
        <input placeholder="Filtrar por Nº BI" value={filtros.bi} onChange={e=>setFiltros({...filtros, bi:e.target.value})} />
        <label>De: </label>
        <input type="date" value={filtros.dataInicio} onChange={e=>setFiltros({...filtros, dataInicio:e.target.value})} />
        <label>Até: </label>
        <input type="date" value={filtros.dataFim} onChange={e=>setFiltros({...filtros, dataFim:e.target.value})} />
        <select value={filtros.tipo} onChange={e=>setFiltros({...filtros, tipo:e.target.value})}>
          <option value="">Todos os Tipos</option>
          {["Matrícula","Mensalidade","Bata","Túnica","Confirmação","Cartão de propina","Cartão de estudante","Folhas de prova","Exames práticos"].map(t=><option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filtros.mes} onChange={e=>setFiltros({...filtros, mes:e.target.value})}>
          <option value="">Todos os Meses</option>
          {meses.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filtros.estado} onChange={e=>setFiltros({...filtros, estado:e.target.value})}>
          <option value="">Todos os Estados</option>
          <option value="regularizado">Regularizado</option>
          <option value="pendente">Pendente</option>
          <option value="em atraso">Em Atraso</option>
        </select>
      </div>

      {/* ---------- TABELA ---------- */}
      <div className="tabela-container">
        <table border="1" className="tabela">
          <thead>
            <tr>
              <th>ID</th>
              <th>Aluno</th>
              <th>Contacto</th>
              <th>Nº BI</th>
              <th>Tipo</th>
              <th>Valor</th>
              <th>Mês</th>
              <th>Pago</th>
              <th>Estado</th>
              <th>Forma de Pagamento</th>
              <th>Data/Hora</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pagamentosPaginados.map(p=>(
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.aluno}</td>
                <td>{p.telefone||"—"}</td>
                <td>{p.numero_bi||"—"}</td>
                <td>{p.tipo}</td>
                <td>{Number(p.valor).toLocaleString()} Kz</td>
                <td>{p.mes}</td>
                <td>{Number(p.pago).toLocaleString()} Kz</td>
                <td style={{backgroundColor:p.estado==="regularizado"?"#d4edda":p.estado==="pendente"?"#fff3cd":"#f8d7da", color:p.estado==="regularizado"?"#155724":p.estado==="pendente"?"#856404":"#721c24", fontWeight:"bold", textAlign:"center"}}>{p.estado}</td>
                <td>{p.forma_de_pagamento}</td>
                <td>{new Date(p.data_hora_pagamento).toLocaleString()}</td>
                <td style={{display:"flex"}}>
                  <button onClick={()=>handleEditPag(p)} style={{backgroundColor: "transparent", boxShadow: "none"}} title="editar"><img src={editar} alt="editar" style={{width:"25px",height:"25px"}}/></button>
                  <button onClick={()=>handleDeletePag(p.id)} style={{backgroundColor: "transparent", boxShadow: "none"}} title="apagar"><img src={apagar} alt="apagar" style={{width:"25px",height:"25px"}}/></button>
                  <button onClick={()=>gerarFaturaPDF(p)} style={{backgroundColor: "transparent", boxShadow: "none"}} title="fatura"><img src={fatura} alt="fatura" style={{ width: "25px", height: "25px" }} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- PAGINAÇÃO ---------- */}
      <div className="formulario" style={{ display:"flex"}}>
        <div style={{ display:"flex"}}>
          <button onClick={()=>mudarPagina(paginaAtual-1)} disabled={paginaAtual===1}>◀ Anterior</button>
          {[...Array(totalPaginas)].map((_,i)=>{ const numeroPagina=i+1; return <button key={i} onClick={()=>mudarPagina(numeroPagina)} style={{fontWeight:numeroPagina===paginaAtual?"bold":"normal", margin:"0 2px"}}>{numeroPagina}</button> })}
          <button onClick={()=>mudarPagina(paginaAtual+1)} disabled={paginaAtual===totalPaginas||totalPaginas===0}>Próxima ▶</button>

          <div style={{marginTop:"10px", display:"flex", justifyContent:"center", alignItems:"center", gap:"10px"}}>
            
            <select style={{ marginLeft: "10px" }} value={itensPorPagina} onChange={e=>{setItensPorPagina(Number(e.target.value)); setPaginaAtual(1);}}>
              
              <option value={20}>20 por página</option>
              <option value={30}>30 por página </option>
              <option value={40}>40 por página</option>
            </select>
            <span>Registros:{pagamentosFiltrados.length}</span>
            <button onClick={exportarPagamentos} ><img src={excel} alt="excel" style={{ width: "25px", height: "25px" }} />Excel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/*---------------------Boletim-----------------------*/ 

function Boletim() {
  const { user } = useAuth();
  const [filtros, setFiltros] = useState({
    curso_id: "",
    turma_id: "",
    classe_id: "",
    periodo_id: "",
    ano_lectivo: "",
    aluno_id: "",
    trimestre: "",
  });

  const [cursos, setCursos] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [boletins, setBoletins] = useState([]);


/*-------------------------exportar PDF------------------------- */


const exportBoletinsPDF = () => {
  import("jspdf").then(async ({ jsPDF }) => {
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Boletins de Notas", 14, 20);
    doc.setFontSize(12);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 14, 30);

    let y = 40;

    boletins.forEach((b, index) => {
      // Cabeçalho do aluno
      doc.setFontSize(13);
      doc.text(`Aluno: ${b.nome_completo}`, 14, y);
      doc.setFontSize(11);
      doc.text(`Curso: ${b.curso}`, 14, y + 8);
      doc.text(`Classe: ${b.classe}`, 80, y + 8);
      doc.text(`Turma: ${b.turma}`, 130, y + 8);
      doc.text(`Período: ${b.periodo}`, 14, y + 16);
      doc.text(`Ano Lectivo: ${b.ano_lectivo}`, 80, y + 16);

      y += 25;

      // Tabela de notas do aluno
      const linhas = b.notas.map((n) => [
        n.disciplina,
        n.mac,
        n.npp,
        n.npt,
        n.mt,
        n.trimestre,
      ]);

      autoTable(doc, {
        startY: y,
        head: [["Disciplina", "MAC", "NPP", "NPT", "MT", "Trimestre"]],
        body: linhas,
        theme: "grid",
      });

      // Atualiza Y e adiciona nova página se necessário
      y = doc.lastAutoTable.finalY + 15;
      if (y > 260 && index < boletins.length - 1) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save("Relatorio_Boletins.pdf");
  });
};


//----------------------------------------------------------------------------------------
  useEffect(() => {
    const carregarFiltros = async () => {
      const [resC, resT, resCl, resP, resA] = await Promise.all([
        axios.get("http://localhost:5000/api/cursos", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/turmas", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/classes", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/periodos", { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get("http://localhost:5000/api/alunos", { headers: { Authorization: `Bearer ${user.token}` } }),
      ]);
      setCursos(resC.data);
      setTurmas(resT.data);
      setClasses(resCl.data);
      setPeriodos(resP.data);
      setAlunos(resA.data);
    };
    carregarFiltros();
  }, [user]);

  const gerarBoletim = async () => {
    try {
      const { curso_id, turma_id, classe_id, periodo_id, ano_lectivo, aluno_id, trimestre } = filtros;
      if (!curso_id || !turma_id || !classe_id || !periodo_id || !ano_lectivo) {
        alert("Preencha todos os filtros antes de gerar o boletim!");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/boletim", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: filtros,
      });

      setBoletins(res.data);
    } catch (err) {
      console.error(err);
      alert("Erro ao gerar boletim");
    }
  };

  return (
    <div className="conteudo">
      <h3>📘 Boletim de Notas</h3>
      {/* FILTROS */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "1rem" }}>
        <select value={filtros.curso_id} onChange={e => setFiltros({ ...filtros, curso_id: e.target.value })}>
          <option value="">Curso</option>
          {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>

        <select value={filtros.turma_id} onChange={e => setFiltros({ ...filtros, turma_id: e.target.value })}>
          <option value="">Turma</option>
          {turmas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
        </select>

        <select value={filtros.classe_id} onChange={e => setFiltros({ ...filtros, classe_id: e.target.value })}>
          <option value="">Classe</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>

        <select value={filtros.periodo_id} onChange={e => setFiltros({ ...filtros, periodo_id: e.target.value })}>
          <option value="">Período</option>
          {periodos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
        </select>

        <input placeholder="Ano Lectivo" value={filtros.ano_lectivo} onChange={e => setFiltros({ ...filtros, ano_lectivo: e.target.value })} />

        <select value={filtros.aluno_id} onChange={e => setFiltros({ ...filtros, aluno_id: e.target.value })}>
          <option value="">Selecione Aluno</option>
          {alunos
            .filter(a => a.curso_id == filtros.curso_id && a.turma_id == filtros.turma_id && a.classe_id == filtros.classe_id && a.periodo_id == filtros.periodo_id)
            .map(a => <option key={a.id} value={a.id}>{a.nome_completo}</option>)}
        </select>

        <select value={filtros.trimestre} onChange={e => setFiltros({ ...filtros, trimestre: e.target.value })}>
          <option value="">Trimestre</option>
          <option value="1">1º Trimestre</option>
          <option value="2">2º Trimestre</option>
          <option value="3">3º Trimestre</option>
        </select>

        <button onClick={gerarBoletim}>Gerar Boletim</button>
      </div>

      {/* TABELA */}
      {boletins.map(b => (
        <div key={b.aluno_id} style={{ marginBottom: "2rem" }}>
          <h4>{b.nome_completo} — {b.classe} ({b.turma})</h4>
          <p><b>Curso:</b> {b.curso} | <b>Período:</b> {b.periodo} | <b>Ano:</b> {b.ano_lectivo}</p>

          <table border="1" className="tabela">
            <thead>
              <tr>
                <th>Disciplina</th>
                <th>MAC</th>
                <th>NPP</th>
                <th>NPT</th>
                <th>MT</th>
                <th>Trimestre</th>
              </tr>
            </thead>
            <tbody>
              {b.notas.map((n, i) => (
                <tr key={i}>
                  <td>{n.disciplina}</td>
                  <td>{n.mac}</td>
                  <td>{n.npp}</td>
                  <td>{n.npt}</td>
                  <td>{n.mt}</td>
                  <td>{n.trimestre}</td>
                </tr>
              ))}
            </tbody>
          </table>


                <div className="flex gap-2 mb-3">
                <button
                 onClick={exportBoletinsPDF}
                 className="bg-red-600 text-white px-3 py-2 rounded">
                  📕 Exportar PDF
                </button>
              </div>


        </div>
      ))}
    </div>
  );
}






/* ------------------------- RELATÓRIOS ------------------------- */

function Relatorios() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("alunos");
  const [loading, setLoading] = useState(true);

  // --- Estados Alunos ---
  const [alunos, setAlunos] = useState([]);
  const [alunosTotal, setAlunosTotal] = useState(0);
  const [filtrosAlunos, setFiltrosAlunos] = useState({
    turma_id: "", curso_id: "", classe_id: "", periodo_id: "", genero: "", ano_lectivo: ""
  });

  // Exportar relatório de alunos em PDF
const exportAlunosPDF = () => {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Relatório de Alunos", 14, 20);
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

// Exportar relatório de alunos em Excel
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


  // --- Opções ---
  const [turmas, setTurmas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periodos, setPeriodos] = useState([]);

  // --- Estados Pagamentos ---
  const [pagamentos, setPagamentos] = useState([]);
  const [pagamentosTotais, setPagamentosTotais] = useState({
    total_valor: 0, total_pago: 0, total_pendente: 0
  });
  const [filtrosPagamentos, setFiltrosPagamentos] = useState({
    tipo: "", estado: "", forma_de_pagamento: "", data_inicio: "", data_fim: ""
  });


  // Função para exportar PDF
const exportPagamentosPDF = () => {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Relatório de Pagamentos", 14, 20);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Total Valor: ${pagamentosTotais.total_valor} Kz`, 14, 40);
    doc.text(`Total Pago: ${pagamentosTotais.total_pago} Kz`, 14, 50);
    doc.text(`Total Pendente: ${pagamentosTotais.total_pendente} Kz`, 14, 60);
    doc.save("Relatorio_Pagamentos.pdf");
  });
};

// Função para exportar Excel
const exportPagamentosExcel = async () => {
  const XLSX = await import("xlsx");
  const dados = pagamentosData.map((p) => ({
    Categoria: p.name,
    Valor: p.value,
  }));
  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pagamentos");
  XLSX.writeFile(wb, "Relatorio_Pagamentos.xlsx");
};

//------------------------------------------------------------------

  // -------------------- FETCH RELATÓRIOS --------------------
  const fetchRelatorios = async () => {
    try {
      setLoading(true);

      // Relatório de alunos
      const alunosRes = await axios.get("http://localhost:5000/api/relatorios/alunos", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: filtrosAlunos
      });
      setAlunos(alunosRes.data.porTurma || []);
      setAlunosTotal(Number(alunosRes.data.total) || 0);

      // Relatório de pagamentos
      const pagamentosRes = await axios.get("http://localhost:5000/api/relatorios/pagamentos", {
        headers: { Authorization: `Bearer ${user.token}` },
        params: filtrosPagamentos
      });

      setPagamentos(pagamentosRes.data.lista || []);
      setPagamentosTotais({
        total_valor: Number(pagamentosRes.data.total_valor) || 0,
        total_pago: Number(pagamentosRes.data.total_pago) || 0,
        total_pendente: Number(pagamentosRes.data.total_pendente) || 0,
      });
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

  // -------------------- USE EFFECTS --------------------
  useEffect(() => {
    fetchOpcoes();
    fetchRelatorios();
  }, [user]);

  useEffect(() => {
    fetchRelatorios();
  }, [filtrosAlunos, filtrosPagamentos]); // Atualiza automaticamente ao mudar filtros

  // -------------------- HANDLERS --------------------
  const handleFiltroAlunoChange = e => {
    const { name, value } = e.target;
    setFiltrosAlunos(prev => ({ ...prev, [name]: value }));
  };

  const handleFiltroPagamentoChange = e => {
    const { name, value } = e.target;
    setFiltrosPagamentos(prev => ({ ...prev, [name]: value }));
  };

  // -------------------- DADOS GRÁFICOS --------------------
  const alunosData = alunos.map(a => ({ turma: a.turma, total: Number(a.total) }));
  const pagamentosData = [
    { name: "Total Valor", value: pagamentosTotais.total_valor },
    { name: "Total Pago", value: pagamentosTotais.total_pago },
    { name: "Total Pendente", value: pagamentosTotais.total_pendente }
  ];

  if (loading) return <p>Carregando relatórios...</p>;

  return (
    <div className="flex p-for gap-6" >
      {/* ---------------- BARRA LATERAL ---------------- */}
      <div className="flex flex-col gap-2" style={{textAlign: "center"}}>
        <button
          className={`p-2 rounded ${activeTab === "alunos" ? "bg-blue-600 text-white" : "hover:bg-gray-200"}`}
          onClick={() => setActiveTab("alunos")} style={{ borderRadius: "8px", backgroundColor:"#eafbe9ab", color:"#000", border:"1px solid #ccc" }}
        >
          Relatório de Alunos
        </button>
        <button
          className={`p-2 rounded ${activeTab === "pagamentos" ? "bg-blue-600 text-white" : "hover:bg-gray-200"}`}
          onClick={() => setActiveTab("pagamentos")} style={{ borderRadius: "8px", backgroundColor:"#eafbe9af", color:"#000", border:"1px solid #ccc" }}
        >
          Relatório de Pagamentos
        </button>
      </div>

      {/* ---------------- CONTEÚDO PRINCIPAL ---------------- */}
      <div className="flex-1" >

        {/* ---------- ALUNOS ---------- */}
        {activeTab === "alunos" && (
          <div>

            <div className="formulario" style={{ display: "flex", gap: "1rem" }}>
              <select name="turma_id" value={filtrosAlunos.turma_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Turma</option>
                {turmas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>

              <select name="curso_id" value={filtrosAlunos.curso_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Curso</option>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>

              <select name="classe_id" value={filtrosAlunos.classe_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Classe</option>
                {classes.map(cl => <option key={cl.id} value={cl.id}>{cl.nome}</option>)}
              </select>

              <select name="periodo_id" value={filtrosAlunos.periodo_id} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Período</option>
                {periodos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>

              <select name="genero" value={filtrosAlunos.genero} onChange={handleFiltroAlunoChange} className="border p-2 rounded">
                <option value="">Gênero</option>
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
              </select>

              <input
                type="text"
                name="ano_lectivo"
                placeholder="Ano Lectivo"
                value={filtrosAlunos.ano_lectivo}
                onChange={handleFiltroAlunoChange}
                className="border p-2 rounded"
              />
            </div>

            {/* RESUMO */}
            <div className="formulario">
              <div className="formulario">
                <h4>Total de Alunos</h4>
                <p className="text-2xl font-bold text-blue-600">{alunosTotal}</p>
              </div>
            </div>

            {/* GRÁFICOS */}
            <div className="formulario">
              <div className="formulario">
                <h4>Alunos por Turma</h4>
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
                <h4>Distribuição de Alunos</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={alunosData} dataKey="total" nameKey="turma" cx="50%" cy="50%" outerRadius={100} label>
                      {alunosData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

    
              </div>
                          <button
        onClick={exportAlunosPDF}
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

        {/* ---------- PAGAMENTOS ---------- */}
        {activeTab === "pagamentos" && (
          <div>
            

            <div className="filtros">
              <select name="tipo" value={filtrosPagamentos.tipo} onChange={handleFiltroPagamentoChange} className="border p-2 rounded">
                <option value="">Tipo</option>
                <option value="Matrícula">Matrícula</option>
                <option value="Mensalidade">Mensalidade</option>
                <option value="Bata">Bata</option>
                <option value="Túnica">Túnica</option>
                <option value="Confirmação">Confirmação</option>
                <option value="Cartão de propina">Cartão de propina</option>
                <option value="Cartão de estudante">Cartão de estudante</option>
                <option value="Folhas de prova">Folhas de prova</option>
                <option value="Exames práticos">Exames práticos</option>
              </select>

              <select name="estado" value={filtrosPagamentos.estado} onChange={handleFiltroPagamentoChange} className="border p-2 rounded">
                <option value="">Estado</option>
                <option value="regularizado">Regularizado</option>
                <option value="pendente">Pendente</option>
                <option value="em atraso">Em atraso</option>
              </select>

              <select name="forma_de_pagamento" value={filtrosPagamentos.forma_de_pagamento} onChange={handleFiltroPagamentoChange} className="border p-2 rounded">
                <option value="">Forma de Pagamento</option>
                <option value="tpa">TPA</option>
                <option value="transferência IBAN">Transferência IBAN</option>
                <option value="express">Express</option>
              </select>

              <input type="date" name="data_inicio" value={filtrosPagamentos.data_inicio} onChange={handleFiltroPagamentoChange} className="border p-2 rounded" />
              <input type="date" name="data_fim" value={filtrosPagamentos.data_fim} onChange={handleFiltroPagamentoChange} className="border p-2 rounded" />
            </div>

            {/* RESUMO */}
            <div className="formulario" style={{ display: "flex", gap: "1rem"}}>
              <div className="formulario">
                <h4>Total Valor</h4>
                <p className="text-2xl font-bold text-blue-600">
                  {pagamentosTotais.total_valor.toLocaleString("pt-AO", { minimumFractionDigits: 2 })} Kz
                </p>
              </div>
              <div className="formulario">
                <h4>Total Pago</h4>
                <p className="text-2xl font-bold text-green-600">
                  {pagamentosTotais.total_pago.toLocaleString("pt-AO", { minimumFractionDigits: 2 })} Kz
                </p>
              </div>
              <div className="formulario">
                <h4>Total Pendente</h4>
                <p className="text-2xl font-bold text-red-600">
                  {pagamentosTotais.total_pendente.toLocaleString("pt-AO", { minimumFractionDigits: 2 })} Kz
                </p>
              </div>
            </div>

            {/* GRÁFICOS */}
            <div className="formulario">
              <div className="formulario">
                <h4>Pagamentos</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={pagamentosData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#2196F3" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="formulario">
                <h4>Distribuição de Pagamentos</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pagamentosData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {pagamentosData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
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

      </div>
    </div>
  );
}





/* ------------------------- PAINEL ADMIN FINANCEIRO ------------------------- */

export default function PainelAdminFinanceiro() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("alunos");

  // ✅ função de logout definida
  const handleLogout = () => {
    logout();            // limpa o contexto/autenticação
    navigate("/login");  // redireciona para a tela de login
  };

  return (
    <div className="painel">
      {/* Cabeçalho */}
      <nav
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "1rem",
          backgroundColor: "lightgray",
          padding: "10px",
        }}
        className="cabecalho"
      >
        <button
          onClick={() => setActiveTab("alunos")}
          style={{
            color:"black",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: activeTab === "alunos" ? "bold" : "normal",
          }}
        >
          <img
            src={alunos}
            alt="alunos"
            style={{ width: "25px", height: "25px", marginBottom: "auto" }}
          />{" "}
          Alunos
        </button>

        <button
          onClick={() => setActiveTab("pagamentos")}
          style={{
            color:"black",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: activeTab === "pagamentos" ? "bold" : "normal",
          }}
        >
          <img
            src={pagamentos}
            alt="pagamentos"
            style={{ width: "25px", height: "25px", marginBottom: "auto" }}
          />{" "}
          Pagamentos
        </button>

        <button
          onClick={() => setActiveTab("relatorios")}
          style={{
            color:"black",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: activeTab === "relatorios" ? "bold" : "normal",
          }}
        >
          <img
            src={relatorios}
            alt="relatorios"
            style={{ width: "25px", height: "25px", marginBottom: "auto" }}
          />{" "}
          Relatórios
        </button>

        <button 
          onClick={() => setActiveTab("boletim")} 
          style={{
            color:"black",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: activeTab === "boletim" ? "bold" : "normal",
          }}>
           Boletim
        </button>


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
          <img
            src={sair}
            alt="sair"
            style={{ width: "25px", height: "20px", marginBottom: "auto" }}
          />
        </button>
      </nav>

      {/* Conteúdo dinâmico */}
      <div className="conteudo">
        {activeTab === "alunos" && <Alunos />}
        {activeTab === "pagamentos" && <Pagamentos />}
        {activeTab === "boletim" && <Boletim />}
        {activeTab === "relatorios" && <Relatorios />}
        
      </div>
    </div>
  );
}