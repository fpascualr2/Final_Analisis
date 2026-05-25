import { useEffect, useState } from "react";
import api from "../api/api";
import {
  Layers,
  Plus,
  RefreshCw,
  FileText,
  Pencil,
  X,
} from "lucide-react";
import "./ModulesLessons.css";

function ModulesLessons() {
  const [cursos, setCursos] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [lecciones, setLecciones] = useState([]);

  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [moduloSeleccionado, setModuloSeleccionado] = useState("");

  const [moduloEditando, setModuloEditando] = useState(null);
  const [leccionEditando, setLeccionEditando] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const [formModulo, setFormModulo] = useState({
    titulo: "",
    descripcion: "",
    orden: 1,
  });

  const [formModuloEdit, setFormModuloEdit] = useState({
    titulo: "",
    descripcion: "",
    orden: 1,
  });

  const [formLeccion, setFormLeccion] = useState({
    titulo: "",
    descripcion: "",
    tipo_contenido: "TEXTO",
    contenido: "",
    url_recurso: "",
    orden: 1,
    duracion_minutos: 10,
  });

  const [formLeccionEdit, setFormLeccionEdit] = useState({
    titulo: "",
    descripcion: "",
    tipo_contenido: "TEXTO",
    contenido: "",
    url_recurso: "",
    orden: 1,
    duracion_minutos: 10,
  });

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    if (cursoSeleccionado) {
      cargarModulos(cursoSeleccionado);
      setModuloSeleccionado("");
      setLecciones([]);
    }
  }, [cursoSeleccionado]);

  useEffect(() => {
    if (moduloSeleccionado) {
      cargarLecciones(moduloSeleccionado);
    }
  }, [moduloSeleccionado]);

  const cargarCursos = async () => {
    try {
      const response = await api.get("/cursos/");
      setCursos(response.data);
    } catch {
      setMensaje("No se pudieron cargar los cursos.");
    }
  };

  const cargarModulos = async (idCurso) => {
    setLoading(true);
    setMensaje("");

    try {
      const response = await api.get(`/cursos/${idCurso}/modulos`);
      setModulos(response.data);
    } catch {
      setMensaje("No se pudieron cargar los módulos.");
    } finally {
      setLoading(false);
    }
  };

  const cargarLecciones = async (idModulo) => {
    setMensaje("");

    try {
      const response = await api.get(`/modulos/${idModulo}/lecciones`);
      setLecciones(response.data);
    } catch {
      setMensaje("No se pudieron cargar las lecciones.");
    }
  };

  const crearModulo = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!cursoSeleccionado) {
      setMensaje("Debes seleccionar un curso.");
      return;
    }

    try {
      await api.post("/modulos", {
        id_curso: Number(cursoSeleccionado),
        titulo: formModulo.titulo,
        descripcion: formModulo.descripcion,
        orden: Number(formModulo.orden),
      });

      setMensaje("Módulo creado correctamente.");

      setFormModulo({
        titulo: "",
        descripcion: "",
        orden: 1,
      });

      cargarModulos(cursoSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear el módulo.");
    }
  };

  const abrirEditarModulo = (modulo) => {
    setModuloEditando(modulo);
    setFormModuloEdit({
      titulo: modulo.titulo || "",
      descripcion: modulo.descripcion || "",
      orden: modulo.orden || 1,
    });
    setMensaje("");
  };

  const cerrarEditarModulo = () => {
    setModuloEditando(null);
  };

  const actualizarModulo = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      await api.put(`/modulos/${moduloEditando.id_modulo}`, {
        titulo: formModuloEdit.titulo,
        descripcion: formModuloEdit.descripcion,
        orden: Number(formModuloEdit.orden),
      });

      setMensaje("Módulo actualizado correctamente.");
      setModuloEditando(null);
      cargarModulos(cursoSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo actualizar el módulo.");
    }
  };

  const crearLeccion = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!moduloSeleccionado) {
      setMensaje("Debes seleccionar un módulo.");
      return;
    }

    try {
      await api.post("/lecciones", {
        id_modulo: Number(moduloSeleccionado),
        titulo: formLeccion.titulo,
        descripcion: formLeccion.descripcion,
        tipo_contenido: formLeccion.tipo_contenido,
        contenido: formLeccion.contenido,
        url_recurso: formLeccion.url_recurso || null,
        orden: Number(formLeccion.orden),
        duracion_minutos: Number(formLeccion.duracion_minutos),
      });

      setMensaje("Lección creada correctamente.");

      setFormLeccion({
        titulo: "",
        descripcion: "",
        tipo_contenido: "TEXTO",
        contenido: "",
        url_recurso: "",
        orden: 1,
        duracion_minutos: 10,
      });

      cargarLecciones(moduloSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo crear la lección.");
    }
  };

  const abrirEditarLeccion = (leccion) => {
    setLeccionEditando(leccion);
    setFormLeccionEdit({
      titulo: leccion.titulo || "",
      descripcion: leccion.descripcion || "",
      tipo_contenido: leccion.tipo_contenido || "TEXTO",
      contenido: leccion.contenido || "",
      url_recurso: leccion.url_recurso || "",
      orden: leccion.orden || 1,
      duracion_minutos: leccion.duracion_minutos || 10,
    });
    setMensaje("");
  };

  const cerrarEditarLeccion = () => {
    setLeccionEditando(null);
  };

  const actualizarLeccion = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      await api.put(`/lecciones/${leccionEditando.id_leccion}`, {
        titulo: formLeccionEdit.titulo,
        descripcion: formLeccionEdit.descripcion,
        tipo_contenido: formLeccionEdit.tipo_contenido,
        contenido: formLeccionEdit.contenido,
        url_recurso: formLeccionEdit.url_recurso || null,
        orden: Number(formLeccionEdit.orden),
        duracion_minutos: Number(formLeccionEdit.duracion_minutos),
      });

      setMensaje("Lección actualizada correctamente.");
      setLeccionEditando(null);
      cargarLecciones(moduloSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo actualizar la lección.");
    }
  };

  const eliminarModulo = async (idModulo) => {
    const confirmar = confirm("¿Deseas eliminar este módulo y sus lecciones?");
    if (!confirmar) return;

    try {
      await api.delete(`/modulos/${idModulo}`);
      setMensaje("Módulo eliminado correctamente.");
      cargarModulos(cursoSeleccionado);
      setLecciones([]);
      setModuloSeleccionado("");
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo eliminar el módulo.");
    }
  };

  const eliminarLeccion = async (idLeccion) => {
    const confirmar = confirm("¿Deseas eliminar esta lección?");
    if (!confirmar) return;

    try {
      await api.delete(`/lecciones/${idLeccion}`);
      setMensaje("Lección eliminada correctamente.");
      cargarLecciones(moduloSeleccionado);
    } catch (error) {
      setMensaje(error.response?.data?.detail || "No se pudo eliminar la lección.");
    }
  };

  return (
    <section className="content-page">
      <div className="page-header">
        <div>
          <h2>Módulos y lecciones</h2>
          <p>Organiza el contenido interno de cada curso.</p>
        </div>

        <button className="btn-primary" onClick={cargarCursos}>
          <RefreshCw size={18} />
          Actualizar
        </button>
      </div>

      {mensaje && <div className="message-box">{mensaje}</div>}

      {moduloEditando && (
        <div className="modal-overlay">
          <form className="card edit-modal" onSubmit={actualizarModulo}>
            <div className="modal-header">
              <h3>Editar módulo</h3>
              <button type="button" className="icon-button" onClick={cerrarEditarModulo}>
                <X size={20} />
              </button>
            </div>

            <label>Título</label>
            <input
              className="input"
              value={formModuloEdit.titulo}
              onChange={(e) =>
                setFormModuloEdit({ ...formModuloEdit, titulo: e.target.value })
              }
              required
            />

            <label>Descripción</label>
            <textarea
              className="input textarea"
              value={formModuloEdit.descripcion}
              onChange={(e) =>
                setFormModuloEdit({ ...formModuloEdit, descripcion: e.target.value })
              }
            />

            <label>Orden</label>
            <input
              className="input"
              type="number"
              min="1"
              value={formModuloEdit.orden}
              onChange={(e) =>
                setFormModuloEdit({ ...formModuloEdit, orden: e.target.value })
              }
            />

            <button className="btn-primary form-button" type="submit">
              Guardar cambios
            </button>
          </form>
        </div>
      )}

      {leccionEditando && (
        <div className="modal-overlay">
          <form className="card edit-modal" onSubmit={actualizarLeccion}>
            <div className="modal-header">
              <h3>Editar lección</h3>
              <button type="button" className="icon-button" onClick={cerrarEditarLeccion}>
                <X size={20} />
              </button>
            </div>

            <label>Título</label>
            <input
              className="input"
              value={formLeccionEdit.titulo}
              onChange={(e) =>
                setFormLeccionEdit({ ...formLeccionEdit, titulo: e.target.value })
              }
              required
            />

            <label>Descripción</label>
            <textarea
              className="input textarea"
              value={formLeccionEdit.descripcion}
              onChange={(e) =>
                setFormLeccionEdit({ ...formLeccionEdit, descripcion: e.target.value })
              }
            />

            <label>Tipo de contenido</label>
            <select
              className="input"
              value={formLeccionEdit.tipo_contenido}
              onChange={(e) =>
                setFormLeccionEdit({ ...formLeccionEdit, tipo_contenido: e.target.value })
              }
            >
              <option value="TEXTO">Texto</option>
              <option value="VIDEO">Video</option>
              <option value="PDF">PDF</option>
              <option value="ENLACE">Enlace</option>
            </select>

            <label>Contenido</label>
            <textarea
              className="input textarea"
              value={formLeccionEdit.contenido}
              onChange={(e) =>
                setFormLeccionEdit({ ...formLeccionEdit, contenido: e.target.value })
              }
            />

            <label>URL recurso</label>
            <input
              className="input"
              value={formLeccionEdit.url_recurso}
              onChange={(e) =>
                setFormLeccionEdit({ ...formLeccionEdit, url_recurso: e.target.value })
              }
            />

            <div className="lesson-two-columns">
              <div>
                <label>Orden</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={formLeccionEdit.orden}
                  onChange={(e) =>
                    setFormLeccionEdit({ ...formLeccionEdit, orden: e.target.value })
                  }
                />
              </div>

              <div>
                <label>Duración minutos</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={formLeccionEdit.duracion_minutos}
                  onChange={(e) =>
                    setFormLeccionEdit({
                      ...formLeccionEdit,
                      duracion_minutos: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <button className="btn-primary form-button" type="submit">
              Guardar cambios
            </button>
          </form>
        </div>
      )}

      <div className="selector-card card">
        <label>Seleccionar curso</label>
        <select
          className="input"
          value={cursoSeleccionado}
          onChange={(e) => setCursoSeleccionado(e.target.value)}
        >
          <option value="">Selecciona un curso</option>
          {cursos.map((curso) => (
            <option key={curso.id_curso} value={curso.id_curso}>
              {curso.titulo} - {curso.estado}
            </option>
          ))}
        </select>
      </div>

      <div className="content-grid">
        <form className="card module-form" onSubmit={crearModulo}>
          <div className="form-title">
            <Layers size={22} />
            <h3>Nuevo módulo</h3>
          </div>

          <label>Título</label>
          <input
            className="input"
            value={formModulo.titulo}
            onChange={(e) => setFormModulo({ ...formModulo, titulo: e.target.value })}
            required
          />

          <label>Descripción</label>
          <textarea
            className="input textarea"
            value={formModulo.descripcion}
            onChange={(e) =>
              setFormModulo({ ...formModulo, descripcion: e.target.value })
            }
          />

          <label>Orden</label>
          <input
            className="input"
            type="number"
            min="1"
            value={formModulo.orden}
            onChange={(e) => setFormModulo({ ...formModulo, orden: e.target.value })}
          />

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear módulo
          </button>
        </form>

        <form className="card lesson-form" onSubmit={crearLeccion}>
          <div className="form-title">
            <FileText size={22} />
            <h3>Nueva lección</h3>
          </div>

          <label>Módulo</label>
          <select
            className="input"
            value={moduloSeleccionado}
            onChange={(e) => setModuloSeleccionado(e.target.value)}
            required
          >
            <option value="">Selecciona un módulo</option>
            {modulos.map((modulo) => (
              <option key={modulo.id_modulo} value={modulo.id_modulo}>
                {modulo.orden}. {modulo.titulo}
              </option>
            ))}
          </select>

          <label>Título</label>
          <input
            className="input"
            value={formLeccion.titulo}
            onChange={(e) => setFormLeccion({ ...formLeccion, titulo: e.target.value })}
            required
          />

          <label>Descripción</label>
          <textarea
            className="input textarea"
            value={formLeccion.descripcion}
            onChange={(e) =>
              setFormLeccion({ ...formLeccion, descripcion: e.target.value })
            }
          />

          <label>Tipo de contenido</label>
          <select
            className="input"
            value={formLeccion.tipo_contenido}
            onChange={(e) =>
              setFormLeccion({ ...formLeccion, tipo_contenido: e.target.value })
            }
          >
            <option value="TEXTO">Texto</option>
            <option value="VIDEO">Video</option>
            <option value="PDF">PDF</option>
            <option value="ENLACE">Enlace</option>
          </select>

          <label>Contenido</label>
          <textarea
            className="input textarea"
            value={formLeccion.contenido}
            onChange={(e) =>
              setFormLeccion({ ...formLeccion, contenido: e.target.value })
            }
          />

          <label>URL recurso</label>
          <input
            className="input"
            value={formLeccion.url_recurso}
            onChange={(e) =>
              setFormLeccion({ ...formLeccion, url_recurso: e.target.value })
            }
            placeholder="Opcional"
          />

          <div className="lesson-two-columns">
            <div>
              <label>Orden</label>
              <input
                className="input"
                type="number"
                min="1"
                value={formLeccion.orden}
                onChange={(e) =>
                  setFormLeccion({ ...formLeccion, orden: e.target.value })
                }
              />
            </div>

            <div>
              <label>Duración minutos</label>
              <input
                className="input"
                type="number"
                min="0"
                value={formLeccion.duracion_minutos}
                onChange={(e) =>
                  setFormLeccion({
                    ...formLeccion,
                    duracion_minutos: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <button className="btn-primary form-button" type="submit">
            <Plus size={18} />
            Crear lección
          </button>
        </form>
      </div>

      <div className="content-lists">
        <div className="card">
          <div className="table-header">
            <h3>Módulos del curso</h3>
            <span>{modulos.length} módulos</span>
          </div>

          {loading ? (
            <p>Cargando módulos...</p>
          ) : (
            <div className="module-list">
              {modulos.map((modulo) => (
                <div
                  className={
                    moduloSeleccionado == modulo.id_modulo
                      ? "module-item active"
                      : "module-item"
                  }
                  key={modulo.id_modulo}
                  onClick={() => setModuloSeleccionado(modulo.id_modulo)}
                >
                  <div>
                    <strong>
                      {modulo.orden}. {modulo.titulo}
                    </strong>
                    <p>{modulo.descripcion || "Sin descripción"}</p>
                  </div>

                  <div className="item-actions">
                    <button
                      className="btn-edit-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditarModulo(modulo);
                      }}
                    >
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      className="btn-danger-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        eliminarModulo(modulo.id_modulo);
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}

              {modulos.length === 0 && <p>No hay módulos registrados para este curso.</p>}
            </div>
          )}
        </div>

        <div className="card">
          <div className="table-header">
            <h3>Lecciones del módulo</h3>
            <span>{lecciones.length} lecciones</span>
          </div>

          <div className="lesson-list">
            {lecciones.map((leccion) => (
              <div className="lesson-item" key={leccion.id_leccion}>
                <div>
                  <strong>
                    {leccion.orden}. {leccion.titulo}
                  </strong>
                  <p>{leccion.descripcion || "Sin descripción"}</p>

                  <div className="lesson-meta">
                    <span>{leccion.tipo_contenido}</span>
                    <span>{leccion.duracion_minutos} min</span>
                    <span>{leccion.estado}</span>
                  </div>
                </div>

                <div className="item-actions">
                  <button
                    className="btn-edit-small"
                    onClick={() => abrirEditarLeccion(leccion)}
                  >
                    <Pencil size={15} />
                    Editar
                  </button>

                  <button
                    className="btn-danger-small"
                    onClick={() => eliminarLeccion(leccion.id_leccion)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            {lecciones.length === 0 && <p>No hay lecciones registradas para este módulo.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ModulesLessons;