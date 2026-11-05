import { ArrowLeft as e, Check as t, CircleDot as n, Eye as r, History as i, Loader2 as a, Monitor as o, Redo2 as s, Save as c, Smartphone as l, Tablet as u, Undo2 as d, Upload as f } from "lucide-react";
import { jsx as p, jsxs as m } from "react/jsx-runtime";
var h = {
	toolbar: "_toolbar_ekssy_1",
	left: "_left_ekssy_19",
	iconButton: "_iconButton_ekssy_32",
	nameGroup: "_nameGroup_ekssy_59",
	nameInput: "_nameInput_ekssy_65",
	nameButton: "_nameButton_ekssy_81",
	statusBadge: "_statusBadge_ekssy_99",
	right: "_right_ekssy_106",
	divider: "_divider_ekssy_114",
	viewportGroup: "_viewportGroup_ekssy_121",
	viewportButton: "_viewportButton_ekssy_130",
	viewportButtonActive: "_viewportButtonActive_ekssy_144",
	saveDirty: "_saveDirty_ekssy_149",
	saveSaving: "_saveSaving_ekssy_158",
	saveSaved: "_saveSaved_ekssy_167",
	saveLabelFull: "_saveLabelFull_ekssy_176",
	saveLabelShort: "_saveLabelShort_ekssy_186",
	actionButton: "_actionButton_ekssy_196",
	actionButtonMuted: "_actionButtonMuted_ekssy_209",
	actionButtonSecondary: "_actionButtonSecondary_ekssy_219",
	actionButtonPrimary: "_actionButtonPrimary_ekssy_233",
	icon: "_icon_ekssy_32",
	iconSm: "_iconSm_ekssy_251",
	spin: "_spin_ekssy_256"
};
//#endregion
//#region ../sml-ui/packages/components/src/StudioEditorToolbar/StudioEditorToolbar.tsx
function g({ name: g, editingName: _, nameValue: v = g, statusLabel: y, statusClassName: b, onNameChange: x, onNameSubmit: S, onNameEditStart: C, onNameEditCancel: w, canUndo: T, canRedo: E, onUndo: D, onRedo: O, viewport: k = "desktop", onViewportChange: A, onHistory: j, saveStatus: M = "idle", onPreview: N, previewControls: P, onSave: F, onPublish: I, showBack: L = !0, onBack: R, className: z }) {
	let B = (e) => {
		A?.(e);
	};
	return /* @__PURE__ */ m("header", {
		className: [h.toolbar, z].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ m("div", {
			className: h.left,
			children: [L ? /* @__PURE__ */ p("button", {
				type: "button",
				onClick: R,
				className: h.iconButton,
				"aria-label": "Voltar",
				children: /* @__PURE__ */ p(e, { className: h.icon })
			}) : null, /* @__PURE__ */ m("div", {
				className: h.nameGroup,
				children: [_ ? /* @__PURE__ */ p("input", {
					value: v,
					onChange: (e) => x?.(e.target.value),
					onBlur: S,
					onKeyDown: (e) => {
						e.key === "Enter" && S?.(), e.key === "Escape" && w?.();
					},
					className: h.nameInput,
					"aria-label": "Nome da academia"
				}) : /* @__PURE__ */ p("button", {
					type: "button",
					onClick: C,
					className: h.nameButton,
					title: "Clique para editar o nome",
					children: g
				}), /* @__PURE__ */ p("span", {
					className: [h.statusBadge, b].filter(Boolean).join(" "),
					children: y
				})]
			})]
		}), /* @__PURE__ */ m("div", {
			className: h.right,
			children: [
				/* @__PURE__ */ p("button", {
					type: "button",
					onClick: D,
					disabled: !T,
					className: h.iconButton,
					title: "Desfazer (Ctrl+Z)",
					children: /* @__PURE__ */ p(d, { className: h.icon })
				}),
				/* @__PURE__ */ p("button", {
					type: "button",
					onClick: O,
					disabled: !E,
					className: h.iconButton,
					title: "Refazer (Ctrl+Shift+Z)",
					children: /* @__PURE__ */ p(s, { className: h.icon })
				}),
				/* @__PURE__ */ p("div", { className: h.divider }),
				/* @__PURE__ */ m("div", {
					className: h.viewportGroup,
					children: [
						/* @__PURE__ */ p("button", {
							type: "button",
							onClick: () => B("desktop"),
							className: [h.viewportButton, k === "desktop" ? h.viewportButtonActive : ""].filter(Boolean).join(" "),
							title: "Desktop",
							children: /* @__PURE__ */ p(o, { className: h.icon })
						}),
						/* @__PURE__ */ p("button", {
							type: "button",
							onClick: () => B("tablet"),
							className: [h.viewportButton, k === "tablet" ? h.viewportButtonActive : ""].filter(Boolean).join(" "),
							title: "Tablet",
							children: /* @__PURE__ */ p(u, { className: h.icon })
						}),
						/* @__PURE__ */ p("button", {
							type: "button",
							onClick: () => B("mobile"),
							className: [h.viewportButton, k === "mobile" ? h.viewportButtonActive : ""].filter(Boolean).join(" "),
							title: "Mobile",
							children: /* @__PURE__ */ p(l, { className: h.icon })
						})
					]
				}),
				/* @__PURE__ */ p("button", {
					type: "button",
					onClick: j,
					className: h.iconButton,
					title: "Histórico de versões",
					"aria-label": "Histórico de versões",
					children: /* @__PURE__ */ p(i, { className: h.icon })
				}),
				/* @__PURE__ */ p("div", { className: h.divider }),
				M === "dirty" ? /* @__PURE__ */ m("span", {
					className: h.saveDirty,
					"aria-live": "polite",
					title: "Alterações não salvas",
					children: [
						/* @__PURE__ */ p(n, { className: h.iconSm }),
						/* @__PURE__ */ p("span", {
							className: h.saveLabelFull,
							children: "Alterações não salvas"
						}),
						/* @__PURE__ */ p("span", {
							className: h.saveLabelShort,
							children: "Não salvo"
						})
					]
				}) : null,
				M === "saving" ? /* @__PURE__ */ m("span", {
					className: h.saveSaving,
					"aria-live": "polite",
					children: [/* @__PURE__ */ p(a, { className: [h.iconSm, h.spin].join(" ") }), "Salvando..."]
				}) : null,
				M === "saved" ? /* @__PURE__ */ m("span", {
					className: h.saveSaved,
					"aria-live": "polite",
					children: [/* @__PURE__ */ p(t, { className: h.iconSm }), "Salvo"]
				}) : null,
				P,
				/* @__PURE__ */ m("button", {
					type: "button",
					onClick: N,
					className: [h.actionButton, h.actionButtonMuted].join(" "),
					children: [/* @__PURE__ */ p(r, { className: h.iconSm }), "Preview"]
				}),
				/* @__PURE__ */ m("button", {
					type: "button",
					onClick: F,
					disabled: M !== "dirty" && M !== "saving",
					className: [h.actionButton, h.actionButtonSecondary].join(" "),
					children: [/* @__PURE__ */ p(c, { className: h.iconSm }), "Salvar"]
				}),
				/* @__PURE__ */ m("button", {
					type: "button",
					onClick: I,
					className: [h.actionButton, h.actionButtonPrimary].join(" "),
					children: [/* @__PURE__ */ p(f, { className: h.iconSm }), "Publicar"]
				})
			]
		})]
	});
}
//#endregion
export { g as StudioEditorToolbar };
