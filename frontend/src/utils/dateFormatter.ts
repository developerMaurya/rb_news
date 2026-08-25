/**
  * Centralized Hindi Date & Time Formatter Utility.
  */

export const formatHindiDate = (
  dateInput?: string | Date | null,
  includeTime: boolean = false,
): string => {
  if (!dateInput) return 'हाल ही में';

  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'हाल ही में';

  return date.toLocaleDateString('hi-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const formatHindiRelativeTime = (dateInput?: string | Date | null): string => {
  if (!dateInput) return 'हाल ही में';

  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'हाल ही में';

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'अभी-अभी';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} मिनट पहले`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} घंटे पहले`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) {
    return 'कल';
  }
  if (diffInDays < 7) {
    return `${diffInDays} दिन पहले`;
  }

  return formatHindiDate(date, false);
};
