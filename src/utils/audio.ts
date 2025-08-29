export class AudioManager {
  private audioContext: AudioContext | null = null;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  }

  async playBreakReminder() {
    if (!this.audioContext) {
      this.fallbackBeep();
      return;
    }

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 1);
      
      setTimeout(() => {
        this.playSecondBeep();
      }, 1200);
      
    } catch (error) {
      console.warn('Failed to play Web Audio beep:', error);
      this.fallbackBeep();
    }
  }

  private async playSecondBeep() {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = 1000;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.5);
    } catch (error) {
      console.warn('Failed to play second beep:', error);
    }
  }

  private fallbackBeep() {
    try {
      const audio = new Audio();
      audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSEGOYTO8N2QQAoUXrTp66hVFApGn+DyvmAaAznA3fHNeSIELIHK8N2QQAoUXrTq6qhVFApFmuPyvmAaAznA3fHNeSEGKIHP8N+OPwUUYK/q66hVFApGmuLyr2AaAznA3fHNeSEFKoTv8d2MQAkWX6/r66pWFgpEmt/yvGEaBDrG3fLLeSAFK4js8dWXRwsVXqz9665UGA5Imtrvtl8jCDy4zPHOeFQGF2Kn1ey7ZS0UMHzY8MKBTwYKZLTm4KdSF1FNnpGVQS0hKSWKgWxsNT1VUl/dWzJGYWvPTWhPEiCr2PDUaTwLHniZu+zHaTADLIzJ88B5TwMKZrbj3KhWCRNFn9DynmYZCz/C9f3SeQkKWKTv66hNGgdIpev8x2gLJafs6Kc3GApWmsHuqGMHIovN8dKBSgUnhubmqlMYCU2X0++hOAUYb8Hp4N+YTwgOZ6rt76hUGAhHo+/JZQIJRrfL5qBTGgtHtufqrVQWDk+Y3vOhOAUYb8Hk4N+YTwgOZ6rt76pSGAhHo+/HZQIJRrfL5qBTGgtGtufrqloZDUqZ4PagOgUYecDl3d+YTwgNZarx76pSGAhHo+/HZgIJRrfL5qBTGgtGtufrqloZDUqY4PadOAQbdcXs3uWaVAUWYq3o66xYHgxMl9rtp1kZEUeg2e+zYC0SPJrV5b5iJQgtfbzr6K5aFwtJmej2qVgYDE6S0OurTREPfNj149x7SgcSX7Hg5bRdHgRGmN7sokoZBVGS2+qyXiQUOJHa8bl4OwMOfKrc7adgHwY+fNny3a5OGAVGmN3qp08XBE6S2+uxXiMRPojs8rl4OwMOfKrc7adgHwY+fNnx3a5OGAVGmN3qp1AXBE6S2+uxXSMRPojs8bx6OwQOcKnZ6qdgHAU7e9f08KxQHAM7l9PqnWEYCUOd2O21YSEFLIHs8bl4OwQOcKna6qdgHAU7e9f08KxQHAM7l9PqnWEYCUOd2O21YSEFLIHs8bl4OwQOcKna6qdgHAU7e9f08KxQHAM7l9PqnWEYCUOd2O21YSEF'; 
      audio.volume = 0.1;
      audio.play().catch(() => {
        console.warn('Could not play fallback audio');
      });
    } catch (error) {
      console.warn('All audio methods failed:', error);
    }
  }
}