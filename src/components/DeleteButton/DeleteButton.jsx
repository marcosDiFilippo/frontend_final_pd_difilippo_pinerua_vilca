import { useState } from 'react';
import { Trash2 } from 'lucide-react';

import Button from '@/components/Button/Button';
import ConfirmDialog from '@/components/ConfirmDialog/ConfirmDialog';
import useToast from '@/components/Toast/useToast';

/**
 * Botón genérico de eliminación con confirmación.
 *
 * No conoce el recurso: el padre decide qué eliminar mediante `onConfirm`.
 * Si `onConfirm` devuelve una promesa, el botón muestra el estado de carga.
 *
 * @param {object} props
 * @param {Function} props.onConfirm
 * @param {string} [props.label='Eliminar']
 * @param {string} [props.title='Eliminar']
 * @param {React.ReactNode} props.message
 * @param {string} [props.confirmLabel='Eliminar']
 * @param {boolean} [props.disabled=false]
 * @param {'sm'|'md'|'lg'} [props.size='sm']
 * @param {boolean} [props.iconOnly=false]
 */
function DeleteButton({
    onConfirm,
    label = 'Eliminar',
    title = 'Eliminar',
    message,
    confirmLabel = 'Eliminar',
    disabled = false,
    size = 'sm',
    iconOnly = false
}) {
    const toast = useToast();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        setLoading(true);

        try {
            await onConfirm();
            setOpen(false);
        } catch (err) {
            toast.error(err.message || 'No se pudo eliminar.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Button
                variant="danger"
                size={size}
                onClick={() => setOpen(true)}
                disabled={disabled}
                aria-label={iconOnly ? label : undefined}
                title={iconOnly ? label : undefined}
            >
                <Trash2 size={16} aria-hidden="true" />
                {iconOnly ? '' : label}
            </Button>

            <ConfirmDialog
                isOpen={open}
                title={title}
                message={message}
                confirmLabel={confirmLabel}
                danger
                loading={loading}
                onConfirm={handleConfirm}
                onCancel={() => setOpen(false)}
            />
        </>
    );
}

export default DeleteButton;
