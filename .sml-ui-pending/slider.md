# Slider · componente novo

**Componente:** `Slider` (não existe no `@smartleader/ui`, nem em 0.29.0)
**Pedido por:** Bruno, revisão do PR #102 (21/10/2026) · plano de ação da pesquisa (card ClickUp 86ajjn4zq)

## Uso hoje (local)

`src/modules/shared/surveys/components/action-plan/ActivityList.tsx` · `ProgressSlider`: o andamento
de cada atividade do plano é um `<input type="range">` nativo com `accent-color` da marca.

- 0 a 100, passo de 10 (`PROGRESS_STEP`) · o valor aparece ao lado ("40%").
- `aria-label` com o nome da atividade e `aria-valuetext` com o percentual.
- Arrastar só mostra o valor; grava ao soltar (`pointerup`), no `keyup` e no `blur` · cada gravação
  vira uma linha no histórico, então não pode gravar a cada pixel.

Outro caso já resolvido à mão no Nutshell: faixa com dois polegares (mín. e máx.), feita com dois
`range` sobrepostos.

## API sugerida

```ts
interface SliderProps {
  value: number;
  min?: number;            // default 0
  max?: number;            // default 100
  step?: number;           // default 1
  onChange?: (value: number) => void;       // a cada passo, durante o arraste
  onChangeEnd?: (value: number) => void;    // ao soltar / tecla / blur · o que grava
  formatValue?: (value: number) => string;  // "40%" · vai pro aria-valuetext e pro rótulo
  showValue?: boolean;                      // rótulo do valor ao lado
  size?: 'sm' | 'md';
  disabled?: boolean;
  'aria-label'?: string;
}
```

Faixa (dois polegares) pode vir depois como `value: [number, number]` ou um `RangeSlider` à parte.

## Visual

Trilho `--sl-gray-200`, preenchido `--sl-brand-600`, polegar branco com borda da marca e anel de foco
do DS · claro e escuro · alvo de toque de 44px no modo `touch`, como o `Checkbox`.

## Ao publicar

Trocar o `ProgressSlider` local pelo `Slider` do DS (`onChangeEnd` no lugar do commit manual) e
apagar o CSS do range em `ActivityList.module.css`.
