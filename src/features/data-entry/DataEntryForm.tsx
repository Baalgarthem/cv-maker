import { useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "../../i18n/LanguageContext";
import type { Course, PortfolioLink, ResumeDocument, WorkExperience, Education, Language } from "../../types/resume";

interface DataEntryFormProps {
  document: ResumeDocument;
  onCancel: () => void;
  onSave: (document: ResumeDocument) => void;
}

const createId = () => crypto.randomUUID();

const createExperience = (): WorkExperience => ({
  id: createId(),
  companyName: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  context: "",
  activities: [""],
});

const createCourse = (): Course => ({ id: createId(), name: "", institution: "", obtainedOn: "", credentialUrl: "" });
const createLink = (): PortfolioLink => ({ id: createId(), icon: "none", label: "", url: "" });
const createEducation = (): Education => ({ id: createId(), institution: "", degree: "", startDate: "" });
const createLanguage = (): Language => ({ id: createId(), name: "", level: "" });

const splitSkills = (value: string) => value.split(",").map((skill) => skill.trim()).filter(Boolean);

interface SkillEditorProps {
  label: string;
  help: string;
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
  compact?: boolean;
}

function SkillEditor({ label, help, value, onChange, suggestions = [], compact = false }: SkillEditorProps) {
  const [input, setInput] = useState("");
  const skills = splitSkills(value);
  const listId = useId();
  const addSkill = () => {
    const additions = splitSkills(input);
    if (additions.length === 0) return;
    const unique = [...skills];
    additions.forEach((skill) => {
      if (!unique.some((current) => current.toLocaleLowerCase() === skill.toLocaleLowerCase())) unique.push(skill);
    });
    onChange(unique.join(", "));
    setInput("");
  };

  return (
    <div className="skill-editor">
      <label>{label}
        <span className="field-help" role="tooltip">{help}</span>
        <div className="skill-add-row">
          <input
            value={input}
            list={suggestions.length > 0 ? listId : undefined}
            placeholder={compact ? "Escribe o selecciona una competencia" : "Escribe una habilidad"}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addSkill();
              }
            }}
          />
          <button type="button" onClick={addSkill}>Añadir</button>
        </div>
      </label>
      {suggestions.length > 0 && <datalist id={listId}>{suggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}</datalist>}
      <div className="skill-list" aria-label={`${label}: elementos añadidos`}>
        {skills.length === 0 && <span className="empty-skill-list">Aún no hay elementos.</span>}
        {skills.map((skill) => (
          <span className="skill-chip" key={skill}>{skill}<button type="button" aria-label={`Eliminar ${skill}`} onClick={() => onChange(skills.filter((item) => item !== skill).join(", "))}>×</button></span>
        ))}
      </div>
    </div>
  );
}

export function DataEntryForm({ document, onCancel, onSave }: DataEntryFormProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<ResumeDocument>(() => structuredClone(document));
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const availableSkills = useMemo(() => [...new Set([...splitSkills(draft.hardSkills || ""), ...splitSkills(draft.softSkills || "")])], [draft.hardSkills, draft.softSkills]);

  const updateExperience = (index: number, changes: Partial<WorkExperience>) => {
    setDraft((current) => ({
      ...current,
      experiences: current.experiences.map((experience, itemIndex) =>
        itemIndex === index ? { ...experience, ...changes } : experience,
      ),
    }));
  };

  const updateEducation = (index: number, changes: Partial<Education>) => {
    setDraft((current) => ({
      ...current,
      education: (current.education || []).map((edu, itemIndex) => itemIndex === index ? { ...edu, ...changes } : edu),
    }));
  };

  const updateLanguage = (index: number, changes: Partial<Language>) => {
    setDraft((current) => ({
      ...current,
      languages: (current.languages || []).map((lang, itemIndex) => itemIndex === index ? { ...lang, ...changes } : lang),
    }));
  };

  const updateCourse = (index: number, changes: Partial<Course>) => {
    setDraft((current) => ({
      ...current,
      courses: current.courses.map((course, itemIndex) => itemIndex === index ? { ...course, ...changes } : course),
    }));
  };

  const updateLink = (index: number, changes: Partial<PortfolioLink>) => {
    setDraft((current) => ({
      ...current,
      portfolioLinks: current.portfolioLinks.map((link, itemIndex) => itemIndex === index ? { ...link, ...changes } : link),
    }));
  };

  const submit = () => {
    onSave({
      ...draft,
      profile: {
        ...draft.profile,
        curp: draft.profile.curp?.trim().toUpperCase(),
        rfc: draft.profile.rfc?.trim().toUpperCase(),
        professionalLicenses: draft.profile.professionalLicenses?.map((license) => ({ prefix: license.prefix?.trim(), number: license.number?.trim() })).filter(l => l.number),
      },
    });
  };

  const handlePhotoChange = (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Selecciona un archivo de imagen válido.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setPhotoError("No fue posible leer la imagen.");
    reader.onload = (event) => {
      const source = event.target?.result;
      if (typeof source !== "string") {
        setPhotoError("No fue posible procesar la imagen.");
        return;
      }
      const image = new Image();
      image.onerror = () => setPhotoError("La imagen no se pudo procesar.");
      image.onload = () => {
        const maxSize = 400;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = window.document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          setPhotoError("No fue posible preparar la imagen.");
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setDraft((current) => ({ ...current, profile: { ...current.profile, picture: canvas.toDataURL("image/jpeg", 0.8) } }));
      };
      image.src = source;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="form-backdrop" role="presentation">
      <section className="data-form-dialog" role="dialog" aria-modal="true" aria-labelledby="data-form-title">
        <header className="data-form-header">
          <div><p className="eyebrow">Información reutilizable</p><h2 id="data-form-title">Completa tu currículum</h2></div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Cerrar formulario">×</button>
        </header>

        <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <fieldset>
            <legend>{t("personalData")}</legend>
            <div className="form-grid three-columns">
              <label>Nombre<input required value={draft.profile.firstName} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, firstName: event.target.value } }))} /></label>
              <label>{t("paternalSurname")}<input required value={draft.profile.paternalSurname} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, paternalSurname: event.target.value } }))} /></label>
              <label>Apellido materno<input required value={draft.profile.maternalSurname} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, maternalSurname: event.target.value } }))} /></label>
              <label>{t("email")} <input type="email" placeholder="Opcional" value={draft.profile.email ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, email: event.target.value } }))} /></label>
              <label>Número telefónico <input type="tel" placeholder="Opcional" value={draft.profile.phone ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, phone: event.target.value } }))} /></label>
              <label>{t("address")} <input placeholder="Opcional" value={draft.profile.address ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, address: event.target.value } }))} /></label>
              
              <div className="contact-display-choice">
                <span>Presentación de contacto</span>
                <div className="segmented-control">
                  <label>
                    <input type="radio" name="contactDisplayMode" checked={draft.contactDisplayMode === "icons"} onChange={() => setDraft((current) => ({ ...current, contactDisplayMode: "icons" }))} />
                    <span className="control-label">Iconos genéricos</span>
                  </label>
                  <label>
                    <input type="radio" name="contactDisplayMode" checked={draft.contactDisplayMode === "text"} onChange={() => setDraft((current) => ({ ...current, contactDisplayMode: "text" }))} />
                    <span className="control-label">Únicamente texto</span>
                  </label>
                </div>
              </div>

              <label>{t("nationalId")} <input maxLength={18} placeholder="Opcional" value={draft.profile.curp ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, curp: event.target.value } }))} /></label>
              <label>{t("taxId")} <input maxLength={13} placeholder="Opcional" value={draft.profile.rfc ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, rfc: event.target.value } }))} /></label>
              <label>{t("socialSecurity")} <input maxLength={11} inputMode="numeric" pattern="[0-9]*" placeholder="Opcional" value={draft.profile.socialSecurity ?? ""} onChange={(event) => { const v = event.target.value.replace(/\D/g, '').slice(0, 11); setDraft((current) => ({ ...current, profile: { ...current.profile, socialSecurity: v } })); }} /></label>
              
              <div className="photo-upload-field">
                <span>Fotografía (Opcional)</span>
                <input ref={photoInputRef} className="visually-hidden-input" type="file" accept="image/*" onChange={(event) => handlePhotoChange(event.target.files?.[0])} />
                <div className="photo-upload-actions">
                  <button className="secondary-button" type="button" onClick={() => photoInputRef.current?.click()}>
                    {draft.profile.picture ? "Cambiar fotografía" : "Cargar fotografía"}
                  </button>
                  {draft.profile.picture && <button className="remove-button" type="button" onClick={() => { setDraft((current) => ({ ...current, profile: { ...current.profile, picture: undefined } })); if (photoInputRef.current) photoInputRef.current.value = ""; setPhotoError(null); }}>Quitar</button>}
                </div>
                {draft.profile.picture && <img className="photo-upload-preview" src={draft.profile.picture} alt="Vista previa de la fotografía de perfil" />}
                {photoError && <span className="field-error" role="alert">{photoError}</span>}
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label className="checkbox-field" style={{ marginBottom: draft.profile.hasDrivingLicense ? "12px" : "0" }}>
                  <input type="checkbox" checked={!!draft.profile.hasDrivingLicense} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, hasDrivingLicense: event.target.checked } }))} />
                  {t("drivingLicenseCheckbox")}
                </label>
                {draft.profile.hasDrivingLicense && (
                  <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "16px" }}>
                    <label>{t("drivingLicensePrefix")}
                      <input placeholder={t("drivingLicensePrefixPlaceholder")} value={draft.profile.drivingLicensePrefix ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, drivingLicensePrefix: event.target.value } }))} />
                    </label>
                    <label>{t("drivingLicense")}
                      <select 
                        required 
                        value={draft.profile.drivingLicenseType ?? ""} 
                        onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, drivingLicenseType: event.target.value } }))}
                      >
                        <option value="" disabled>—</option>
                        {draft.profile.drivingLicenseType && !["A", "B", "C", "D", "E", "F", "Internacional"].includes(draft.profile.drivingLicenseType) && (
                          <option value={draft.profile.drivingLicenseType}>{draft.profile.drivingLicenseType}</option>
                        )}
                        <option value="A">{t("drivingLicenseA")}</option>
                        <option value="B">{t("drivingLicenseB")}</option>
                        <option value="C">{t("drivingLicenseC")}</option>
                        <option value="D">{t("drivingLicenseD")}</option>
                        <option value="E">{t("drivingLicenseE")}</option>
                        <option value="F">{t("drivingLicenseF")}</option>
                        <option value="Internacional">{t("drivingLicenseIntl")}</option>
                      </select>
                    </label>
                    <label>{t("drivingLicenseValidity")}
                      <select value={draft.profile.drivingLicenseValidity ?? "omit"} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, drivingLicenseValidity: event.target.value as any } }))}>
                        <option value="omit">{t("drivingLicenseValidityOmit")}</option>
                        <option value="valid">{t("drivingLicenseValidityValid")}</option>
                        <option value="expired">{t("drivingLicenseValidityExpired")}</option>
                      </select>
                    </label>
                    <label>{t("drivingLicenseNumberLabel")}
                      <input placeholder="Opcional" value={draft.profile.drivingLicenseNumber ?? ""} onChange={(event) => setDraft((current) => ({ ...current, profile: { ...current.profile, drivingLicenseNumber: event.target.value } }))} />
                    </label>
                  </div>
                )}
                <div className="license-fields">
                  {(draft.profile.professionalLicenses?.length ? draft.profile.professionalLicenses : [{ prefix: "", number: "" }]).map((license, licenseIndex) => (
                    <div key={licenseIndex} style={{ marginBottom: "12px" }}>
                      <div className="license-label-wrap">
                        Cédula profesional {licenseIndex > 0 && licenseIndex + 1}
                        {licenseIndex === 0 && (draft.profile.professionalLicenses?.length || 1) < 3 && (
                          <button className="add-small-btn" type="button" aria-label="Añadir otra cédula profesional" title="Añadir otra cédula profesional" onClick={(e) => { e.preventDefault(); setDraft((current) => ({ ...current, profile: { ...current.profile, professionalLicenses: [...(current.profile.professionalLicenses?.length ? current.profile.professionalLicenses : [{ prefix: "", number: "" }]), { prefix: "", number: "" }] } })); }}>+</button>
                        )}
                        {licenseIndex > 0 && (
                          <button className="remove-small-btn" type="button" aria-label={`Eliminar cédula profesional ${licenseIndex + 1}`} title="Eliminar cédula" onClick={(e) => { e.preventDefault(); setDraft((current) => ({ ...current, profile: { ...current.profile, professionalLicenses: current.profile.professionalLicenses?.filter((_, itemIndex) => itemIndex !== licenseIndex) } })); }}>×</button>
                        )}
                      </div>
                      <div className="form-grid" style={{ gridTemplateColumns: "1fr 2fr", gap: "8px" }}>
                        <input 
                          placeholder="Prefijo (opcional)" 
                          value={license.prefix ?? ""} 
                          onChange={(event) => setDraft((current) => {
                            const licenses = current.profile.professionalLicenses?.length ? [...current.profile.professionalLicenses] : [{ prefix: "", number: "" }];
                            licenses[licenseIndex] = { ...licenses[licenseIndex], prefix: event.target.value };
                            return { ...current, profile: { ...current.profile, professionalLicenses: licenses } };
                          })} 
                        />
                        <input 
                          type="number" 
                          placeholder="Solo números" 
                          value={license.number} 
                          onChange={(event) => setDraft((current) => {
                            const licenses = current.profile.professionalLicenses?.length ? [...current.profile.professionalLicenses] : [{ prefix: "", number: "" }];
                            licenses[licenseIndex] = { ...licenses[licenseIndex], number: event.target.value };
                            return { ...current, profile: { ...current.profile, professionalLicenses: licenses } };
                          })} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <label className="full-field">Perfil profesional<textarea rows={4} value={draft.professionalSummary} onChange={(event) => setDraft((current) => ({ ...current, professionalSummary: event.target.value }))} /></label>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading">
              <legend>Experiencia laboral</legend>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <label className="checkbox-field" style={{ margin: 0, fontSize: "0.82rem", fontWeight: 500 }}>
                  <input type="checkbox" checked={draft.hideExperienceDates || false} onChange={(e) => setDraft((current) => ({ ...current, hideExperienceDates: e.target.checked }))} />
                  {t("hideExperienceDates")}
                </label>
                <button className="text-button" type="button" onClick={() => setDraft((current) => ({ ...current, experiences: [...current.experiences, createExperience()] }))}>{t("addExperience")}</button>
              </div>
            </div>
            <div className="repeatable-list">
              {draft.experiences.map((experience, experienceIndex) => (
                <article className="repeatable-card" key={experience.id}>
                  <div className="card-heading"><strong>Experiencia {experienceIndex + 1}</strong><button className="remove-button" type="button" onClick={() => setDraft((current) => ({ ...current, experiences: current.experiences.filter(({ id }) => id !== experience.id) }))}>{t("removeEducation")}</button></div>
                  <div className="form-grid three-columns">
                    <label>{t("company")}<input required value={experience.companyName} onChange={(event) => updateExperience(experienceIndex, { companyName: event.target.value })} /></label>
                    <label>Fecha inicial<input required type="month" value={experience.startDate} onChange={(event) => updateExperience(experienceIndex, { startDate: event.target.value })} /></label>
                    <label>Fecha final<input type="month" disabled={experience.isCurrent} required={!experience.isCurrent} value={experience.endDate ?? ""} onChange={(event) => updateExperience(experienceIndex, { endDate: event.target.value })} /></label>
                  </div>
                  <label className="checkbox-field"><input type="checkbox" checked={experience.isCurrent} onChange={(event) => updateExperience(experienceIndex, { isCurrent: event.target.checked, endDate: event.target.checked ? "" : experience.endDate })} />Trabajo actualmente aquí</label>
                  <label className="full-field">Contexto<textarea rows={3} value={experience.context} onChange={(event) => updateExperience(experienceIndex, { context: event.target.value })} /></label>
                  <div className="full-field">
                    <SkillEditor
                      compact
                      label="Incluir competencias"
                      help="Reutiliza habilidades duras o blandas ya capturadas. Empieza a escribir para ver coincidencias y pulsa Añadir."
                      value={experience.tags?.join(", ") || ""}
                      suggestions={availableSkills}
                      onChange={(value) => updateExperience(experienceIndex, { tags: splitSkills(value) })}
                    />
                  </div>
                  <div className="form-grid" style={{ gridTemplateColumns: "1fr 180px", gap: "12px", marginTop: "16px" }}>
                    <label>Logro o destacado
                      <textarea rows={2} placeholder="Ej. Reduje el tiempo de entrega un 20 %." value={experience.highlight ?? ""} onChange={(event) => updateExperience(experienceIndex, { highlight: event.target.value })} />
                    </label>
                    <label>Posición
                      <select value={experience.highlightPlacement ?? "after"} onChange={(event) => updateExperience(experienceIndex, { highlightPlacement: event.target.value as "before" | "after" })}>
                        <option value="before">Antes de actividades</option>
                        <option value="after">Después de actividades</option>
                      </select>
                    </label>
                  </div>
                  <div className="activities-heading"><span>Actividades realizadas</span><button className="text-button" type="button" onClick={() => updateExperience(experienceIndex, { activities: [...experience.activities, ""] })}>+ Actividad</button></div>
                  {experience.activities.map((activity, activityIndex) => (
                    <div className="inline-field" key={`${experience.id}-${activityIndex}`}>
                      <input required aria-label={`Actividad ${activityIndex + 1}`} value={activity} onChange={(event) => updateExperience(experienceIndex, { activities: experience.activities.map((item, itemIndex) => itemIndex === activityIndex ? event.target.value : item) })} />
                      <button type="button" aria-label={`Eliminar actividad ${activityIndex + 1}`} onClick={() => updateExperience(experienceIndex, { activities: experience.activities.filter((_, itemIndex) => itemIndex !== activityIndex) })}>×</button>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading">
              <legend>{t("education")}</legend>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <label className="checkbox-field" style={{ margin: 0, fontSize: "0.82rem", fontWeight: 500 }}>
                  <input type="checkbox" checked={draft.hideEducationDates || false} onChange={(e) => setDraft((current) => ({ ...current, hideEducationDates: e.target.checked }))} />
                  {t("hideEducationDates")}
                </label>
                <button className="text-button" type="button" onClick={() => setDraft((current) => ({ ...current, education: [...(current.education || []), createEducation()] }))}>{t("addEducation")}</button>
              </div>
            </div>

            <div className="repeatable-list">
              {(draft.education || []).map((edu, index) => (
                <article className="repeatable-card" key={edu.id}>
                  <div className="card-heading"><strong>{t("institution")} {index + 1}</strong><button className="remove-button" type="button" onClick={() => setDraft((current) => ({ ...current, education: current.education.filter(({ id }) => id !== edu.id) }))}>{t("removeEducation")}</button></div>
                  <div className="form-grid three-columns">
                    <label>{t("institution")}<input required value={edu.institution} onChange={(event) => updateEducation(index, { institution: event.target.value })} /></label>
                    <label>{t("startDate")}<input required value={edu.startDate} placeholder="Ej. 2015" onChange={(event) => updateEducation(index, { startDate: event.target.value })} /></label>
                    <label>{t("endDate")}<input value={edu.endDate ?? ""} disabled={edu.isCurrent} placeholder="Ej. 2019" onChange={(event) => updateEducation(index, { endDate: event.target.value })} /></label>
                  </div>
                  <div className="form-grid" style={{ marginTop: 16 }}>
                    <label>Título o grado obtenido<input required value={edu.degree} onChange={(event) => updateEducation(index, { degree: event.target.value })} /></label>
                  </div>
                  <label className="checkbox-field"><input type="checkbox" checked={edu.isCurrent} onChange={(event) => updateEducation(index, { isCurrent: event.target.checked, endDate: event.target.checked ? "" : edu.endDate })} />Estudio actualmente aquí</label>
                </article>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading"><legend>{t("skills")}</legend></div>
            <div className="form-grid" style={{ gap: "24px" }}>
              <SkillEditor
                label={t("hardSkills")}
                help="Incluye herramientas, software, técnicas y conocimientos que puedes demostrar; por ejemplo: Excel, Python, contabilidad o AutoCAD."
                value={draft.hardSkills || ""}
                onChange={(value) => setDraft((current) => ({ ...current, hardSkills: value }))}
              />
              <SkillEditor
                label={t("softSkills")}
                help="Incluye capacidades interpersonales y formas de trabajar; por ejemplo: liderazgo, comunicación, adaptación o trabajo en equipo."
                value={draft.softSkills || ""}
                onChange={(value) => setDraft((current) => ({ ...current, softSkills: value }))}
              />
            </div>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading"><legend>{t("languages")}</legend><button className="text-button" type="button" onClick={() => setDraft((current) => ({ ...current, languages: [...(current.languages || []), createLanguage()] }))}>{t("addLanguage")}</button></div>
            <div className="repeatable-list">
              {(draft.languages || []).map((lang, index) => (
                <article className="repeatable-card compact-card" key={lang.id}>
                  <div className="form-grid three-columns">
                    <label>{t("languageName")}<input required value={lang.name} placeholder="Ej. Inglés" onChange={(event) => updateLanguage(index, { name: event.target.value })} /></label>
                    <label>{t("skillLevel")}<input required value={lang.level} placeholder="Ej. B2 Intermedio" onChange={(event) => updateLanguage(index, { level: event.target.value })} /></label>
                    <div style={{ alignSelf: "end" }}>
                      <button className="remove-button" type="button" onClick={() => setDraft((current) => ({ ...current, languages: current.languages.filter(({ id }) => id !== lang.id) }))}>{t("removeLanguage")}</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading">
              <legend>{t("courses")}</legend>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <label className="checkbox-field" style={{ margin: 0, fontSize: "0.82rem", fontWeight: 500 }}>
                  <input type="checkbox" checked={draft.hideCourseDates || false} onChange={(e) => setDraft((current) => ({ ...current, hideCourseDates: e.target.checked }))} />
                  {t("hideCourseDates")}
                </label>
                <button className="text-button" type="button" onClick={() => setDraft((current) => ({ ...current, courses: [...current.courses, createCourse()] }))}>{t("addCourse")}</button>
              </div>
            </div>
            <div className="repeatable-list">
              {draft.courses.map((course, index) => (
                <article className="repeatable-card compact-card" key={course.id}>
                  <div className="form-grid" style={{ gridTemplateColumns: "1.2fr 1fr 1fr 1fr", gap: "10px" }}>
                    <label>{t("courseName")} *<input required placeholder="Obligatorio" value={course.name} onChange={(event) => updateCourse(index, { name: event.target.value })} /></label>
                    <label>{t("institution")} (Opcional)<input placeholder="Ej. Coursera, Udemy..." value={course.institution ?? ""} onChange={(event) => updateCourse(index, { institution: event.target.value })} /></label>
                    <label>{t("courseDate")} (Opcional)<input type="month" value={course.obtainedOn ?? ""} onChange={(event) => updateCourse(index, { obtainedOn: event.target.value })} /></label>
                    <label>{t("portUrl")}<input type="text" placeholder="Opcional" value={course.credentialUrl ?? ""} onChange={(event) => updateCourse(index, { credentialUrl: event.target.value })} /></label>
                  </div>
                  <button className="remove-button" type="button" onClick={() => setDraft((current) => ({ ...current, courses: current.courses.filter(({ id }) => id !== course.id) }))}>{t("removeCourse")}</button>
                </article>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <div className="fieldset-heading"><legend>{t("portfolio")}</legend><button className="text-button" type="button" onClick={() => setDraft((current) => ({ ...current, portfolioLinks: [...current.portfolioLinks, createLink()] }))}>{t("addPortfolio")}</button></div>
            <div className="repeatable-list">
              {draft.portfolioLinks.map((link, index) => (
                <article className="repeatable-card compact-card" key={link.id}>
                    <div className="form-grid three-columns">
                      <label>{t("portTitle")}<input required placeholder={t("portTitlePlaceholder")} value={link.label} onChange={(event) => updateLink(index, { label: event.target.value })} />
                      </label>
                      <label>{t("portIcon")}<div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                          <select 
                            style={{ flex: 1 }}
                            value={link.icon?.startsWith('data:') ? 'custom' : (link.icon || 'none')} 
                            onChange={(event) => {
                              if (event.target.value === 'custom') {
                                window.document.getElementById(`icon-upload-${link.id}`)?.click();
                              } else {
                                updateLink(index, { icon: event.target.value });
                              }
                            }}
                          >
                            <option value="none">{t("portIconNone")}</option>
                            <option value="web">Web</option>
                            <option value="github">GitHub</option>
                            <option value="gitlab">GitLab</option>
                            <option value="instagram">Instagram</option>
                            <option value="facebook">Facebook</option>
                            <option value="drive">Google Drive</option>
                            <option value="mega">MEGA</option>
                            <option value="custom">{t("portIconCustom")}</option>
                          </select>
                          {link.icon?.startsWith('data:') && <img src={link.icon} alt="Icon" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />}
                          <input 
                            id={`icon-upload-${link.id}`} 
                            type="file" 
                            accept=".ico" 
                            style={{ display: 'none' }} 
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  updateLink(index, { icon: e.target?.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }} 
                          />
                        </div>
                      </label>
                      <label>{t("portUrl")}<input required type="text" value={link.url} onChange={(event) => updateLink(index, { url: event.target.value })} />
                      </label>
                    </div>
                  <button className="remove-button" type="button" onClick={() => setDraft((current) => ({ ...current, portfolioLinks: current.portfolioLinks.filter(({ id }) => id !== link.id) }))}>{t("removePortfolio")}</button>
                </article>
              ))}
            </div>
          </fieldset>

          <footer className="form-actions"><button className="secondary-button" type="button" onClick={onCancel}>{t("cancel")}</button><button className="primary-button" type="submit">{t("saveAndPreview")}</button></footer>
        </form>
      </section>
    </div>
  );
}


