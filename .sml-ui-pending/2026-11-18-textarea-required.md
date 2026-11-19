# `required` do `Textarea` não chega ao elemento

**De onde veio:** revisão de DS do PR #80 (Metas · Plano de metas), 17/11/2026,
ao trocar o `<textarea>` cru pelo `Textarea` do pacote.

## O que acontece

`<Textarea label="Justificativa" required />` desenha o asterisco no rótulo e
para por aí. Medido no app:

```
rotulo:       "Justificativa*"   ← ok
ta.required:  false
aria-required: null
```

O próprio JSDoc do pacote diz isso ("Marks the field as required (adds * after
label)"), então é comportamento, não defeito de build · mas a consequência é que
o campo parece obrigatório para quem vê e não é anunciado como obrigatório para
quem ouve. O asterisco sozinho não tem significado programático.

## O que falta

`required` devia repassar `aria-required="true"` ao `<textarea>` (e vale olhar o
`Input` e o `Select`, que provavelmente têm o mesmo contrato). `aria-required` é
o certo em vez do `required` nativo: o nativo dispara a validação do navegador,
que num modal sem `<form>` não ajuda e atrapalha quem tem o próprio controle de
erro.

## Quem está esperando

- **Metas · encerrar meta** (`shared/goals/components/CloseGoalModal.tsx`), que
  hoje passa `aria-required="true"` à mão, com o motivo no comentário. Quando o
  pacote resolver, a linha sai.
