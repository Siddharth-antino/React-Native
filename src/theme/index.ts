import { StyleSheet } from 'react-native';

export const colors = {
    background: '#f8fafc',
    card: '#ffffff',
    text: '#0f172a',
    mutedText: '#64748b',
    primary: '#16a34a',
    danger: '#dc2626',
    border: '#cbd5e1',
} as const;

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
} as const;

export const commonStyles = StyleSheet.create({
    flex1: {
        flex: 1,
    },
    screen: {
        flex: 1,
        backgroundColor: colors.background,
        padding: spacing.md,
    },
    input: {
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: colors.text,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonDisabled: {
        opacity: 0.6,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    errorText: {
        color: colors.danger,
        fontSize: 13,
        marginTop: spacing.xs,
    },
});