export function formatCurrency(amount: number, useBengaliNumerals = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN').format(abs);

  if (!useBengaliNumerals) {
    return `৳${formatted}`;
  }

  const enToBnDigits: Record<string, string> = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
    ',': ',', '.': '.'
  };

  const bn = formatted.split('').map(char => enToBnDigits[char] || char).join('');
  return `৳${bn}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);
}

export function getCleanPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[^0-9+]/g, '');
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    cleaned = '88' + cleaned;
  } else if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  return cleaned;
}

export function createWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = getCleanPhoneNumber(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function generateBakiMessage(params: {
  contactName: string;
  amount: number;
  flow: 'in' | 'out';
  newBalance: number;
  shopName: string;
}): string {
  const { contactName, amount, flow, newBalance, shopName } = params;
  const msgStatus = flow === 'out'
    ? `আপনার খাতায় ৳${amount} টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।`
    : `আপনার বাকি হিসাব থেকে ৳${amount} টাকা পরিশোধ করা হয়েছে।`;

  const balanceType = newBalance < 0 ? 'বাকি' : (newBalance > 0 ? 'জমা' : 'সমান');
  return `প্রিয় ${contactName},\n${msgStatus}\nআপনার বর্তমান মোট ${balanceType} হিসাব: ৳${Math.abs(newBalance)} টাকা।\n- ধন্যবাদ, ${shopName}।`;
}

export function compressImageFile(file: File, maxWidth = 1200, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Failed to load image for compression'));
    };
    reader.onerror = (error) => reject(error);
  });
}
