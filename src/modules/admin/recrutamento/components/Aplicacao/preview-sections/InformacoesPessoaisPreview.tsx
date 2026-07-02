import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button, DatePicker, Icon, Input, Select } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { AnimatedReveal } from '../AnimatedReveal';
import type { AplicacaoConfig, FieldRequirement } from '../../../data/aplicacao-fields';
import { BR_ESTADOS_OPTIONS } from '../../../data/aplicacao-extras';
import styles from './preview-sections.module.css';

/* ISO yyyy-mm-dd ↔ Date · sml-ui DatePicker usa Date | null. */
function isoToDate(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function dateToISO(d: Date | null): string {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface InformacoesPessoaisPreviewProps {
  config: AplicacaoConfig;
}

/* InformacoesPessoaisPreview · seção SEMPRE visível do step 2 preview.
   Mesmo que todos os campos configuráveis estejam `hidden`, a seção
   continua aparecendo com "Nome e sobrenome" e "Email" (campos
   implicitamente obrigatórios pra qualquer candidatura).

   Phase E · todos os campos formatados consomem sml-ui Tier 1
   (DatePicker, Select, Input com prefix R$) · matches step 1.
   Estado é throwaway · só pro admin visualizar o look do form. */
export function InformacoesPessoaisPreview({ config }: InformacoesPessoaisPreviewProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [dataNasc, setDataNasc] = useState('');
  const [cargoAtual, setCargoAtual] = useState('');
  const [ultimoSalario, setUltimoSalario] = useState('');
  const [endereco, setEndereco] = useState('');
  const [estado, setEstado] = useState('');
  const [contato, setContato] = useState('');
  const [expectativa, setExpectativa] = useState('');
  const [sobre, setSobre] = useState('');

  /* Foto de perfil · URL local via createObjectURL. Revoga ao remover ou
     desmontar pra evitar leak de memória. */
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    /* Cleanup ao desmontar · revoga a URL atual (se houver). */
    return () => {
      if (fotoUrl) URL.revokeObjectURL(fotoUrl);
    };
    /* eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup revoga a object URL no unmount; deps vazio é intencional */
  }, []);

  function handleFotoSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    /* Revoga URL anterior antes de criar nova · evita leak. */
    if (fotoUrl) URL.revokeObjectURL(fotoUrl);
    setFotoUrl(URL.createObjectURL(file));
    /* Reset value pra permitir re-upload do mesmo arquivo. */
    e.target.value = '';
  }

  function handleFotoRemove() {
    if (fotoUrl) URL.revokeObjectURL(fotoUrl);
    setFotoUrl(null);
  }

  const show = (req: FieldRequirement) => req !== 'hidden';
  const isReq = (req: FieldRequirement) => req === 'required';

  return (
    <div className={styles.stack}>
      {/* Foto de perfil · sempre primeiro quando visível.
         Card horizontal com avatar + textos + ações · estado vazio mostra
         só "Upload da foto", estado preenchido inclui também "Remover foto". */}
      <AnimatedReveal show={show(config.fotoPerfil)}>
        <div className={styles.fotoCard}>
          <div className={styles.fotoLeft}>
            <span className={styles.fotoAvatar} aria-hidden="true">
              {fotoUrl ? (
                <img src={fotoUrl} alt="" className={styles.fotoAvatarImg} />
              ) : (
                <Icon name="user-01" size={24} />
              )}
            </span>
            <div className={styles.fotoText}>
              <span className={styles.fotoTitle}>
                Foto de perfil
                {isReq(config.fotoPerfil) && (
                  <span aria-hidden="true" className={styles.fotoRequiredMark}>
                    *
                  </span>
                )}
              </span>
              <span className={styles.fotoSub}>JPG, PNG (máx. 50MB)</span>
            </div>
          </div>
          <div className={styles.fotoActions}>
            {fotoUrl && (
              <Button
                variant="destructive-secondary"
                size="md"
                iconLeading={<Icon name="trash-01" size={16} />}
                onClick={handleFotoRemove}
              >
                Remover foto
              </Button>
            )}
            <Button
              variant="secondary"
              size="md"
              iconLeading={<Icon name="upload-cloud-02" size={16} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload da foto
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              className={styles.fotoHiddenInput}
              onChange={handleFotoSelect}
              aria-hidden="true"
              tabIndex={-1}
            />
          </div>
        </div>
      </AnimatedReveal>

      {/* Nome + Email · sempre visíveis (implicit required) */}
      <Input
        label="Nome e sobrenome"
        required
        type="text"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Digite seu nome e sobrenome..."
      />

      <Input
        label="Email"
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="seu@email.com"
      />

      {/* Data + Cargo · grid 2 cols. Toda a linha colapsa quando ambos
         escondem. Animação individual de cada campo é feita pelo
         AnimatedReveal interno (fade simultâneo com o slot vazio). */}
      <AnimatedReveal show={show(config.dataNascimento) || show(config.cargoAtual)}>
        <div className={styles.row2}>
          {show(config.dataNascimento) && (
            <DatePicker
              id="prev-data-nasc"
              label="Data de nascimento"
              required={isReq(config.dataNascimento)}
              value={isoToDate(dataNasc)}
              onChange={(d) => setDataNasc(dateToISO(d))}
            />
          )}
          {show(config.cargoAtual) && (
            <Input
              label="Cargo atual"
              required={isReq(config.cargoAtual)}
              type="text"
              value={cargoAtual}
              onChange={(e) => setCargoAtual(e.target.value)}
              placeholder="Ex: Designer Sênior"
            />
          )}
        </div>
      </AnimatedReveal>

      {/* Último salário + Endereço · grid 2 */}
      <AnimatedReveal show={show(config.ultimoSalario) || show(config.endereco)}>
        <div className={styles.row2}>
          {show(config.ultimoSalario) && (
            <Input
              label="Último salário"
              required={isReq(config.ultimoSalario)}
              type="text"
              inputMode="decimal"
              value={ultimoSalario}
              onChange={(e) => setUltimoSalario(e.target.value)}
              placeholder="0,00"
              prefix="R$"
            />
          )}
          {show(config.endereco) && (
            <Input
              label="Endereço"
              required={isReq(config.endereco)}
              type="text"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Rua, número, bairro"
            />
          )}
        </div>
      </AnimatedReveal>

      {/* Estado + Contato · grid 2 */}
      <AnimatedReveal show={show(config.estado) || show(config.contato)}>
        <div className={styles.row2}>
          {show(config.estado) && (
            <Select
              id="prev-estado"
              label="Estado"
              required={isReq(config.estado)}
              value={estado}
              options={BR_ESTADOS_OPTIONS}
              onChange={setEstado}
              placeholder="Selecione"
            />
          )}
          {show(config.contato) && (
            <Input
              label="Contato"
              required={isReq(config.contato)}
              type="tel"
              value={contato}
              onChange={(e) => setContato(e.target.value)}
              placeholder="(00) 00000-0000"
              prefix="+55"
            />
          )}
        </div>
      </AnimatedReveal>

      {/* Expectativa salarial · single col, Input prefix R$ */}
      <AnimatedReveal show={show(config.expectativaSalarial)}>
        <Input
          label="Expectativa salarial"
          required={isReq(config.expectativaSalarial)}
          type="text"
          inputMode="decimal"
          value={expectativa}
          onChange={(e) => setExpectativa(e.target.value)}
          placeholder="0,00"
          prefix="R$"
        />
      </AnimatedReveal>

      {/* Sobre o candidato · textarea full width */}
      <AnimatedReveal show={show(config.sobreCandidato)}>
        <div className={styles.field}>
          <FieldLabel htmlFor="prev-sobre" required={isReq(config.sobreCandidato)}>
            Sobre você
          </FieldLabel>
          <textarea
            id="prev-sobre"
            className={styles.textarea}
            value={sobre}
            onChange={(e) => setSobre(e.target.value)}
            placeholder="Nos conte um pouco sobre você..."
            rows={4}
          />
        </div>
      </AnimatedReveal>
    </div>
  );
}
