import React, { useEffect, useState } from "react";
import { Sparkles, Check, ArrowRight, Loader2 } from "lucide-react";
import KedGoLogo from "../../components/KedGoLogo";
import {
  readPromoCode,
  offerFromValidation,
  formatBRL,
  type PromoOffer,
  type PromoValidationResponse,
} from "./promo.logic";

const PLAN_BLURB: Record<string, string> = {
  pass: "Recursos avançados e inteligentes para 1 viagem.",
  annual: "Todas as suas viagens por 1 ano: roteiros com a KedIA, leitura de recibos e modo offline.",
  founders_lifetime: "Acesso vitalício a todos os recursos, sem mensalidade.",
};

interface PromoGateProps {
  /** Tela de entrada que aparece depois da promoção (ou direto, se não houver promoção). */
  renderLogin: (options: { startInRegister: boolean }) => React.ReactNode;
}

type GateState =
  | { step: "checking" }
  | { step: "promo"; offer: PromoOffer }
  | { step: "login"; startInRegister: boolean };

/**
 * Antes do login, mostra a página da promoção para quem chegou por um link com cupom
 * promocional ativo (?ref=, ?cupom=…). Sem cupom, ou com cupom inválido/pausado,
 * vai direto para o login.
 */
export function PromoGate({ renderLogin }: PromoGateProps) {
  const [state, setState] = useState<GateState>(() =>
    readPromoCode(window.location.search, window.location.pathname)
      ? { step: "checking" }
      : { step: "login", startInRegister: false },
  );

  useEffect(() => {
    if (state.step !== "checking") return;
    const code = readPromoCode(window.location.search, window.location.pathname);
    if (!code) {
      setState({ step: "login", startInRegister: false });
      return;
    }
    let cancelled = false;
    fetch(`/api/referral/validate/${encodeURIComponent(code)}`)
      .then((res) => (res.ok ? (res.json() as Promise<PromoValidationResponse>) : null))
      .catch(() => null)
      .then((data) => {
        if (cancelled) return;
        const offer = offerFromValidation(code, data);
        setState(offer ? { step: "promo", offer } : { step: "login", startInRegister: false });
      });
    return () => {
      cancelled = true;
    };
  }, [state.step]);

  if (state.step === "login") return <>{renderLogin({ startInRegister: state.startInRegister })}</>;

  if (state.step === "checking") {
    return (
      <div className="min-h-screen bg-[#1E3A5F] flex items-center justify-center" data-testid="promo-carregando">
        <Loader2 className="w-8 h-8 text-amber-200 animate-spin" aria-label="Carregando" />
      </div>
    );
  }

  const { offer } = state;
  return (
    <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4" data-testid="promo-landing">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-[#1E3A5F] bg-gradient-to-br from-[#1E3A5F] to-[#162B48] p-8 text-center relative overflow-hidden flex flex-col items-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#D95D39]/20 rounded-full blur-2xl transform translate-x-8 -translate-y-8" />
          <div className="bg-white/90 px-5 py-3 rounded-2xl shadow-lg mb-4 border border-white/20">
            <KedGoLogo size={48} showSlogan={false} />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D95D39] text-white text-[10px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Promoção por tempo limitado
          </span>
          <h1 className="text-white text-xl font-extrabold mt-3 leading-snug">
            Seu roteiro de viagem, sem perrengue, com desconto
          </h1>
          <p className="text-amber-200 text-xs font-bold mt-2">
            Cupom <span data-testid="promo-codigo" className="font-black tracking-wider">{offer.code}</span>
          </p>
        </div>

        <div className="p-6 space-y-4">
          {offer.plans.map((plan) => (
            <div
              key={plan.id}
              data-testid={`promo-plano-${plan.id}`}
              className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="font-extrabold text-slate-800 text-sm">{plan.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{PLAN_BLURB[plan.id]}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] text-slate-400 line-through font-bold">{formatBRL(plan.originalPrice)}</p>
                <p className="text-lg font-black text-[#D95D39] leading-tight">{formatBRL(plan.finalPrice)}</p>
              </div>
            </div>
          ))}

          <ul className="space-y-1.5 text-xs text-slate-600 font-semibold">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Crie sua conta grátis e teste por 15 dias.</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Escolha o plano na hora de assinar.</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> O desconto já vem aplicado.</li>
          </ul>

          <button
            type="button"
            data-testid="btn-promo-continuar"
            onClick={() => setState({ step: "login", startInRegister: true })}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#D95D39] hover:bg-[#c4512f] text-white font-black rounded-2xl transition-colors cursor-pointer text-sm"
          >
            Criar conta e aproveitar <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="btn-promo-ja-tenho-conta"
            onClick={() => setState({ step: "login", startInRegister: false })}
            className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            Já tenho conta
          </button>
        </div>
      </div>
    </div>
  );
}
