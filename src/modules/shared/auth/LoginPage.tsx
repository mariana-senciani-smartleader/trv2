import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage } from '../../../hooks/useLanguage';
import { AuthLayout } from './components/AuthLayout';
import { LoginForm, LoginSignupPrompt } from './components/LoginForm';
import { LOGIN_COPY, resolveLoginLocale } from './login-copy';

/**
 * Proposta visual de login · layout split com marca, tokens e campos Smartleader.
 * Submit/OAuth são mock · navegam para /home.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const copy = LOGIN_COPY[resolveLoginLocale(language)];
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const finishDemo = async () => {
    setPending(true);
    setFormError(null);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setPending(false);
    navigate('/home');
  };

  /* A proposta é mock: nem as credenciais nem o provider são lidos ainda, então
     os handlers são declarados sem parâmetro · o tipo das props continua sendo
     honrado (uma função de menos aridade satisfaz a assinatura). */
  const handleSubmit = async () => {
    await finishDemo();
  };

  const handleOAuth = async () => {
    await finishDemo();
  };

  return (
    <AuthLayout
      variant="split"
      title={copy.heading}
      description={copy.description}
      footer={<LoginSignupPrompt />}
    >
      <LoginForm
        pending={pending}
        formError={formError}
        onSubmit={handleSubmit}
        onForgotPassword={() => setFormError(copy.forgotMock)}
        onOAuth={handleOAuth}
      />
    </AuthLayout>
  );
}
