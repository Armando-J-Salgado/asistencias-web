import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/http';
import { FaArrowLeft } from 'react-icons/fa';

type AshRow = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isActive: boolean;
};

export function AssistantSectionAssistantships() {
  const { sectionId = '' } = useParams();

  const nav = useNavigate();
  const qc = useQueryClient();

  const [modal, setModal] = useState<'create' | null>(null);
  const [edit, setEdit] = useState<AshRow | null>(null);

  const q = useQuery({
    queryKey: ['assistantships', sectionId],
    enabled: Boolean(sectionId),
    queryFn: async () => (await api.get<AshRow[]>(`/sections/${sectionId}/assistantships`)).data,
  });

  const createMut = useMutation({
    mutationFn: async (p: { date: string; startTime: string; endTime: string }) =>
      api.post(`/sections/${sectionId}/assistantships`, p),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assistantships', sectionId] });
      setModal(null);
    },
  });

  const patchMut = useMutation({
    mutationFn: async (p: { id: string; patch: Partial<AshRow> }) =>
      api.patch(`/sections/${sectionId}/assistantships/${p.id}`, p.patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assistantships', sectionId] });
      setEdit(null);
    },
  });

  if (q.isLoading) return <p className="muted">Cargando…</p>;

  return (
    <div>
      <Link 
        to="/assistant/sections"
        className="flex flex-row items-center gap-1 my-2"
      >
        <FaArrowLeft className="w-4 h-4" />
        Secciones
      </Link>

      <div className="flex flex-row w-full items-center justify-between mb-3">
        <h2 className='font-semibold text-xl my-5'>Ayudantías</h2>

        <button type="button" className="btn" onClick={() => setModal('create')}>
          Nueva ayudantía
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Inicio</th>
            <th>Fin</th>
            <th>Estado</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {(q.data ?? []).map((row) => (
            <tr key={row.id}>
              <td>{row.date.slice(0, 10)}</td>
              <td>{row.startTime}</td>
              <td>{row.endTime}</td>
              <td>{row.isActive ? <span className="pill ok">Activa</span> : <span className="pill bad">Archivada</span>}</td>
              <td>
                <div className="row">
                  <button type="button" className="btn secondary" onClick={() => setEdit(row)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => nav(`/assistant/assistantships/${row.id}/dashboard`)}
                  >
                    Detalle / tablero
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal === 'create' && (
        <div className="modal-backdrop" role="dialog">
          <div className="modal">
            <h3>Nueva ayudantía</h3>

            <CreateForm
              onClose={() => setModal(null)}

              onSubmit={(payload) =>
                createMut.mutateAsync(payload).catch(() => alert('No se pudo crear'))
              }
            />
          </div>
        </div>
      )}


      {edit && (


        <div className="modal-backdrop" role="dialog">


          <div className="modal">


            <h3>Editar ayudantía</h3>


            <EditForm


              row={edit}



              onClose={() => setEdit(null)}




              onSubmit={(patch) =>


                patchMut.mutateAsync({ id: edit.id, patch }).catch(() => alert('Falló'))




              }



            />


          </div>


        </div>


      )}



    </div>


  );


}



function CreateForm({




  onClose,


  onSubmit,


}: {




  onClose: () => void;





  onSubmit: (p: { date: string; startTime: string; endTime: string }) => Promise<unknown>;

}) {




  const [date, setDate] = useState('');


  const [startTime, setSt] = useState('07:30');


  const [endTime, setEt] = useState('09:30');




  const submit = async (e: FormEvent) => {


    e.preventDefault();


    const isoDate = `${date}T12:00:00.000Z`;


    await onSubmit({ date: isoDate, startTime, endTime });


  };

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label>Fecha</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <div className="field">
        <label>Inicio (HH:mm)</label>
        <input value={startTime} onChange={(e) => setSt(e.target.value)} />
      </div>
      <div className="field">
        <label>Fin</label>

        <input value={endTime} onChange={(e) => setEt(e.target.value)} />
      </div>


      <div className="row">


        <button className="btn" type="submit">


          Guardar


        </button>


        <button type="button" className="btn secondary" onClick={onClose}>


          Cerrar


        </button>


      </div>


    </form>


  );


}




function EditForm({




  row,


  onClose,


  onSubmit,


}: {




  row: AshRow;





  onClose: () => void;





  onSubmit: (patch: Partial<AshRow>) => Promise<unknown>;

}) {


  const [date, setDate] = useState(row.date.slice(0, 10));


  const [startTime, setSt] = useState(row.startTime);


  const [endTime, setEt] = useState(row.endTime);





  const save = async (e: FormEvent) => {


    e.preventDefault();


    const isoDate = `${date}T12:00:00.000Z`;


    await onSubmit({ date: isoDate as any, startTime, endTime });


  };


  const archive = async () => {


    await onSubmit({ isActive: false });


    onClose();


  };




  return (


    <form onSubmit={save}>


      <div className="field">


        <label>Fecha</label>



        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />



      </div>



      <div className="field">



        <label>Inicio</label>



        <input value={startTime} onChange={(e) => setSt(e.target.value)} />



      </div>



      <div className="field">



        <label>Fin</label>



        <input value={endTime} onChange={(e) => setEt(e.target.value)} />



      </div>



      <div className="row">



        <button className="btn" type="submit">



          Guardar cambios



        </button>



        <button type="button" className="btn secondary" onClick={archive}>



          Dar de baja



        </button>



        <button type="button" className="btn secondary" onClick={onClose}>



          Cancelar



        </button>



      </div>



    </form>



  );


}



