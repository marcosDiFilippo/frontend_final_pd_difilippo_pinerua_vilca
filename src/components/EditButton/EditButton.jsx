import { Pencil } from 'lucide-react';

import Button from '@/components/Button/Button';

/**
 * Botón genérico de edición.
 *
 * @param {object} props
 * @param {Function} props.onClick
 * @param {string} [props.label='Editar']
 * @param {boolean} [props.disabled=false]
 * @param {'sm'|'md'|'lg'} [props.size='sm']
 * @param {boolean} [props.iconOnly=false]
 */
function EditButton({
    onClick,
    label = 'Editar',
    disabled = false,
    size = 'sm',
    iconOnly = false
}) {
    return (
        <Button
            variant="edit"
            size={size}
            onClick={onClick}
            disabled={disabled}
            aria-label={iconOnly ? label : undefined}
            title={iconOnly ? label : undefined}
        >
            <Pencil size={16} aria-hidden="true" />
            {iconOnly ? '' : label}
        </Button>
    );
}

export default EditButton;
