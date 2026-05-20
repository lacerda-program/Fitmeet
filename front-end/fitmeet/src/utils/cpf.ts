export function formatCPF(value: string): string {
  return value
    .replace(/\D/g, "") // Remove tudo que não for número
    .replace(/(\d{3})(\d)/, "$1.$2") // 123.4
    .replace(/(\d{3})(\d)/, "$1.$2") // 123.456.7
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2") // 123.456.789-01
    .slice(0, 14);
}

export function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, "");

  // CPF deve ter 11 dígitos
  if (cleaned.length !== 11) return false;

  // Rejeita CPFs com todos os dígitos iguais
  if (/^(\d)\1{10}$/.test(cleaned)) return false;

  let sum = 0;
  let remainder: number;

  // Validação do primeiro dígito verificador
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;

  if (remainder !== parseInt(cleaned.charAt(9))) {
    return false;
  }

  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;

  if (remainder !== parseInt(cleaned.charAt(10))) {
    return false;
  }

  return true;
}