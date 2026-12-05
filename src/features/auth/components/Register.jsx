import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { login as loginRequest, register as registerRequest } from '../api';
import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import Input from '@/components/Input/Input';
import './Register.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const EMPTY_FORM = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
};

const validate = (form) => {
    const errors = {};

    if (!form.firstName.trim()) errors.firstName = 'Ingresá tu nombre.';
    if (!form.lastName.trim()) errors.lastName = 'Ingresá tu apellido.';

    if (!form.email.trim()) {
        errors.email = 'Ingresá tu correo electrónico.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
        errors.email = 'Ingresá un correo válido, por ejemplo nombre@correo.com.';
    }

    if (!form.phone.trim()) {
        errors.phone = 'Ingresá un teléfono de contacto.';
    } else if (!/^\d{8,15}$/.test(form.phone.replace(/[\s-]/g, ''))) {
        errors.phone = 'El teléfono tiene que tener entre 8 y 15 números.';
    }

    if (!form.password) {
        errors.password = 'Ingresá una contraseña.';
    } else if (form.password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `La contraseña tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    if (form.confirmPassword !== form.password) {
        errors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    return errors;
};

function Register() {
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, login } = useAuth();
    const navigate = useNavigate();

    if (user) {
        return <Navigate to="/home" replace />;
    }

    const updateField = (field) => (e) => {
        setForm((current) => ({ ...current, [field]: e.target.value }));
        setErrors((current) => ({ ...current, [field]: '' }));
        setError('');
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        const validationErrors = validate(form);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        const email = form.email.trim().toLowerCase();
        const password = form.password;

        try {
            setLoading(true);
            setError('');

            await registerRequest({
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email,
                phone: form.phone.replace(/[\s-]/g, ''),
                password,
            });

            // El registro no abre sesión: hacemos login con las mismas credenciales.
            try {
                const loggedUser = await loginRequest(email, password);
                login(loggedUser);
                navigate('/home', { replace: true });
            } catch {
                navigate('/login', { replace: true });
            }
        } catch (err) {
            if (err.status === 409) {
                setErrors({ email: err.message });
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <Card title="Crear cuenta">
                <p className="register-intro">
                    Creá tu cuenta de cliente para gestionar a tus mascotas. Las cuentas de
                    veterinarios, recepción y administración las crea el equipo de la clínica.
                </p>

                <form className="register-form" onSubmit={handleRegister} noValidate>
                    <div className="register-row">
                        <Input
                            label="Nombre"
                            value={form.firstName}
                            onChange={updateField('firstName')}
                            error={errors.firstName}
                            autoComplete="given-name"
                            maxLength={100}
                            required
                        />
                        <Input
                            label="Apellido"
                            value={form.lastName}
                            onChange={updateField('lastName')}
                            error={errors.lastName}
                            autoComplete="family-name"
                            maxLength={100}
                            required
                        />
                    </div>

                    <Input
                        label="Correo electrónico"
                        type="email"
                        value={form.email}
                        onChange={updateField('email')}
                        error={errors.email}
                        placeholder="nombre@correo.com"
                        autoComplete="email"
                        maxLength={255}
                        required
                    />

                    <Input
                        label="Teléfono"
                        type="tel"
                        value={form.phone}
                        onChange={updateField('phone')}
                        error={errors.phone}
                        placeholder="1155550001"
                        autoComplete="tel"
                        maxLength={30}
                        required
                    />

                    <Input
                        label="Contraseña"
                        type="password"
                        value={form.password}
                        onChange={updateField('password')}
                        error={errors.password}
                        helpText={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
                        autoComplete="new-password"
                        maxLength={72}
                        required
                    />

                    <Input
                        label="Repetir contraseña"
                        type="password"
                        value={form.confirmPassword}
                        onChange={updateField('confirmPassword')}
                        error={errors.confirmPassword}
                        autoComplete="new-password"
                        maxLength={72}
                        required
                    />

                    {error && (
                        <p className="register-error" role="alert">
                            {error}
                        </p>
                    )}

                    <Button type="submit" loading={loading}>
                        Crear cuenta
                    </Button>
                </form>

                <p className="register-footer">
                    ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
                </p>
            </Card>
        </div>
    );
}

export default Register;