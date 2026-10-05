---
date: 2026-09-07
target: packages/components/src/AcademyShowcase/AcademyShowcase.tsx
summary: slot `sidebarFooter` no fim da lista de academias (permite o "+" inline de curadoria)
status: pending
---

## Diff

```diff
 export interface AcademyShowcaseProps {
   items: AcademyShowcaseItem[];
   ...
   sidebarEyebrow?: string | null;
+  /**
+   * Conteúdo renderizado depois do último item da lista lateral, dentro do
+   * mesmo `nav`. Serve para ações de curadoria do consumer (ex.: um botão
+   * "Adicionar academia" no fim da fileira, no editor do Studio).
+   * Ignorado quando `sidebarEyebrow === null` (lista lateral desligada).
+   */
+  sidebarFooter?: ReactNode;
   ...
 }
```

```diff
             <nav className={styles.sidebarNav}>
               {items.map((item, i) => {
                 const isActive = i === safeIndex;
                 return (
                   <button
                     key={item.id}
                     type="button"
                     onClick={() => goTo(i)}
                     className={`${styles.sidebarItem} ${
                       isActive ? styles.sidebarItemActive : ""
                     }`}
                   >
                     <ArrowRight
                       size={14}
                       className={styles.sidebarArrow}
                       style={{ opacity: isActive ? 1 : 0 }}
                       aria-hidden
                     />
                     <span>{item.sidebarLabel}</span>
                   </button>
                 );
               })}
+              {sidebarFooter}
             </nav>
```

Assinatura da função também recebe `sidebarFooter` no destructuring, sem default.

## Motivo

A reunião de 31/08 (Atualização da Universidade e Academias) pediu, no componente de
showcase de academias, o mesmo esquema de curadoria que as linhas por categoria já têm:
um `+` no **fim da fileira** de academias.

Nas `CategoryRow` isso é trivial porque a fileira é do Nutshell (`AddAcademyTile` entra
como último tile). No showcase a fileira de academias é a lista lateral **dentro** do
`AcademyShowcase`, e o componente não expõe nenhum slot (`children`, `footer`, `trailing`),
então não há onde pendurar o botão sem estilizar internals do pacote.

Uma tentativa anterior desligou a lista lateral do pacote (`sidebarEyebrow={null}`) e a
reimplementou no Nutshell com CSS local, só para conseguir anexar o `+`. Isso quebrou o
alinhamento da seção (a coluna local de 144px empurrava o showcase 164px para dentro e
deixava 184px mortos à direita, enquanto todas as outras seções da página iam de ponta a
ponta) e violava a invariante 12. Foi revertido em favor deste slot.

## Nota Nutshell

Enquanto o pacote não sobe, a curadoria do showcase continua em duas vias já existentes:
a barra de chips logo abaixo do carrossel (`AcademyShowcaseSection` em
`components/university-landing.tsx`) e o `LinkedAcademiesEditor` no inspetor. Ambas
adicionam e removem academias corretamente; só a **posição** pedida (inline no fim da
fileira) depende deste slot.

O checkout irmão `../sml-ui` está em **0.10.0** e o pacote instalado no Nutshell em
**0.20.0**, então esta mudança **não pode** ser aplicada pelo checkout local sem regredir
o pacote. Precisa ser feita no fonte atualizado do `sml-ui`.
