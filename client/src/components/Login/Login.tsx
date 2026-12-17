import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../AuthForm/AuthForm';
import type { AuthField } from '../AuthForm/AuthForm';
import type { SigninData } from '../../types/api';
import { API_MESSAGES } from '../../utils/apiConstants';

const FIELDS: AuthField[] = [
  {
    name: 'email',
    label: 'Correo electrónico',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'tucorreo@ejemplo.com',
  },
  {
    name: 'password',
    label: 'Contraseña',
    type: 'password',
    autoComplete: 'current-password',
    placeholder: 'Tu contraseña',
  },
];

interface LoginLocationState {
  email?: string;
  registered?: boolean;
}

interface LoginProps {
  onLogin: (data: SigninData) => Promise<void>;
}

function Login({ onLogin }: LoginProps) {
  const location = useLocation();
  const state = (location.state ?? {}) as LoginLocationState;

  return (
    <AuthForm
      title="Iniciar sesión"
      submitText="Entrar"
      loadingText="Entrando…"
      fields={FIELDS}
      initialValues={{ email: state.email ?? '' }}
      notice={state.registered ? API_MESSAGES.SIGNUP_SUCCESS : undefined}
      onSubmit={({ email, password }) => onLogin({ email, password })}
      footer={
        <>
          ¿Aún no tienes cuenta?{' '}
          <Link className="auth__link" to="/signup">
            Regístrate
          </Link>
        </>
      }
    />
  );
}

export default Login;
