import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { api } from "../lib/http";
import { useAuth } from "../context/AuthContext";
import type { Me } from "../types";
import { FaInfoCircle, FaUser } from "react-icons/fa";

function apiErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string | string[] }
      | undefined;
    if (Array.isArray(data?.message)) return data.message.join(", ");
    if (typeof data?.message === "string") return data.message;
    return err.message;
  }
  return err instanceof Error ? err.message : "Error desconocido";
}

function PhotoUploadSection({
  photoError,
  photoLoading,
  photoFile,
  onSelectPhoto,
  onSavePhoto,
}: {
  photoError: string;
  photoLoading: boolean;
  photoFile: File | null;
  onSelectPhoto: (file: File | undefined) => void;
  onSavePhoto: () => void;
}) {
  return (
    <>
      <div className="field mt-3">
        <label>Subir foto</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => onSelectPhoto(e.target.files?.[0])}
        />
      </div>
      <button
        className="btn"
        type="button"
        disabled={photoLoading || !photoFile}
        onClick={() => void onSavePhoto()}
        style={{ marginTop: 8 }}
      >
        {photoLoading ? "Guardando…" : "Guardar foto"}
      </button>
      {photoError ? (
        <p
          className="muted"
          style={{ color: "var(--danger, #c0392b)", marginTop: 8 }}
        >
          {photoError}
        </p>
      ) : null}
    </>
  );
}

export function Profile() {
  const { refreshMe, logout } = useAuth();
  const navigate = useNavigate();
  const [me, setLocal] = useState<Me | null>(null);
  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [idCard, setIdCard] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [cur, setCurPw] = useState("");
  const [np, setNp] = useState("");
  const [confirmNp, setConfirmNp] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);

  const isStudent =
    me?.personas.includes("STUDENT") && !me?.personas.includes("ADMIN");

  const loadMe = async () => {
    const { data } = await api.get<Me>("/users/me");
    setLocal(data);
    setName(data.name);
    setLastname(data.lastname);
    if (data.student) {
      setIdCard(data.student.idCard);
      setImageUrl(data.student.imageUrl ?? "");
    }
    return data;
  };

  useEffect(() => {
    void loadMe();
  }, []);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (isStudent) return;
    try {
      await api.patch("/users/me", { name, lastname, idCard, imageUrl });
      await refreshMe();
      await loadMe();
      alert("Guardado");
    } catch (err) {
      alert(apiErrorMessage(err));
    }
  };

  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (np.length < 8) {
      setPwError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (np !== confirmNp) {
      setPwError("La confirmación no coincide con la nueva contraseña.");
      return;
    }
    setPwLoading(true);
    try {
      await api.patch("/users/me/password", {
        currentPassword: cur,
        newPassword: np,
      });
      setCurPw("");
      setNp("");
      setConfirmNp("");
      logout();
      alert("Contraseña actualizada. Inicia sesión con tu nueva contraseña.");
      navigate("/login");
    } catch (err) {
      setPwError(apiErrorMessage(err));
    } finally {
      setPwLoading(false);
    }
  };

  const onSelectPhoto = (file: File | undefined) => {
    setPhotoError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Selecciona un archivo de imagen (JPG, PNG, etc.).");
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const savePhoto = async () => {
    if (!photoFile) {
      setPhotoError("Elige una imagen antes de guardar.");
      return;
    }
    setPhotoError("");
    setPhotoLoading(true);
    try {
      const form = new FormData();
      form.append("file", photoFile);
      const { data } = await api.post<{ publicUrl: string }>(
        "/storage/student-photo",
        form,
      );
      await api.patch("/users/me", { imageUrl: data.publicUrl });
      setImageUrl(data.publicUrl);
      await refreshMe();
      await loadMe();
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
      setPhotoFile(null);
      alert("Foto actualizada");
    } catch (err) {
      setPhotoError(apiErrorMessage(err));
    } finally {
      setPhotoLoading(false);
    }
  };

  const avatarSrc = photoPreview ?? imageUrl ?? me?.student?.imageUrl ?? "";
  const photoProps = {
    photoError,
    photoLoading,
    photoFile,
    onSelectPhoto,
    onSavePhoto: savePhoto,
  };

  if (!me) return <p className="muted">Cargando perfil…</p>;

  return (
    <div className="row" style={{ alignItems: "flex-start" }}>
      <div className="card relative" style={{ flex: 1, minWidth: 280 }}>
        <h2 className="font-bold text-3xl mt-3">Perfil</h2>
        <p className="muted mb-5">
          {me.email} |{" "}
          {me.personas.join(", ") === "STUDENT"
            ? "Estudiante"
            : me.personas.join(", ") === "ASSISTANT"
              ? "Ayudante"
              : "Administrador"}
        </p>
        {isStudent ? (
          <div>
            <div className="field">
              <label>Nombre</label>
              <p>{name}</p>
            </div>
            <div className="field">
              <label>Apellido</label>
              <p>{lastname}</p>
            </div>
            <div className="field">
              <label>Carnet</label>
              <p>{idCard}</p>
            </div>
            <p
              className="muted flex flex-row items-baseline justify-start gap-1"
              style={{ marginBottom: 12 }}
            >
              <FaInfoCircle className="w-4 h-4" />
              Los datos personales los asigna un administrador. Solo puedes
              cambiar tu fotografía y contraseña.
            </p>
            {avatarSrc ? (
              <img
                className="avatar w-56 h-56 md:absolute md:right-0 md:top-0 md:rounded-tl-none md:rounded-br-none"
                src={avatarSrc}
                alt="Foto de perfil"
                style={{ marginBottom: 12 }}
              />
            ) : (
              <div className=" avatar flex rounded-lg p-3 bg-gray-200 h-56 w-56 items-center justify-center lg:absolute lg:right-0 lg:top-0 lg:rounded-tl-none lg:rounded-br-none">
                <FaUser className="h-48 w-48" />
              </div>
            )}
            <PhotoUploadSection {...photoProps} />
          </div>
        ) : (
          <form onSubmit={saveProfile}>
            <div className="field">
              <label>Nombre</label>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>Apellido</label>
              <input
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
              />
            </div>
            {me.student ? (
              <>
                <div className="field">
                  <label>Carnet</label>
                  <input
                    value={idCard}
                    onChange={(e) => setIdCard(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>URL de foto (opcional)</label>
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>
                <PhotoUploadSection {...photoProps} />
              </>
            ) : null}
            <button className="btn" type="submit">
              Guardar cambios
            </button>
          </form>
        )}
      </div>

      <div className="card" style={{ flex: 1, minWidth: 280 }}>
        <h3>Cambiar contraseña</h3>
        <form onSubmit={changePw}>
          <div className="field">
            <label>Contraseña actual</label>
            <input
              value={cur}
              onChange={(e) => setCurPw(e.target.value)}
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <div className="field">
            <label>Nueva contraseña</label>
            <input
              value={np}
              onChange={(e) => setNp(e.target.value)}
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
          <div className="field">
            <label>Confirmar nueva contraseña</label>
            <input
              value={confirmNp}
              onChange={(e) => setConfirmNp(e.target.value)}
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
          {pwError ? (
            <p
              className="muted"
              style={{ color: "var(--danger, #c0392b)", marginBottom: 8 }}
            >
              {pwError}
            </p>
          ) : null}
          <button className="btn secondary" type="submit" disabled={pwLoading}>
            {pwLoading ? "Actualizando…" : "Actualizar contraseña"}
          </button>
        </form>
      </div>
    </div>
  );
}
