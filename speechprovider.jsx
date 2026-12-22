import React, { createContext, useContext, useRef, useState, useCallback, useEffect } from "react";

const SpeechContext = createContext(null);

export const SpeechProvider = ({ children }) => {
  const utteranceRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null); // { id, title, subtitle, text }
  const [voiceError, setVoiceError] = useState(false);
  const [rate, setRate] = useState(1);
  const [voiceURI, setVoiceURI] = useState("en-US");

  // Keep a ref of text & settings so pause/resume never loses position
  const stateRef = useRef({ text: "", rate: 1, voiceURI: "en-US" });
  stateRef.current = { text: currentTrack?.text || "", rate, voiceURI };

  const synth = window.speechSynthesis;

  const buildUtterance = useCallback((text, currentRate, currentVoiceURI) => {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = currentRate;
    u.lang = currentVoiceURI || "en-US";
    const voices = synth.getVoices();
    const voice = voices.find(v => v.lang.includes(currentVoiceURI.split("-")[0]));
    if (voice) u.voice = voice;
    u.onstart = () => { setIsPlaying(true); setIsPaused(false); };
    u.onpause = () => setIsPaused(true);
    u.onresume = () => { setIsPaused(false); setIsPlaying(true); };
    u.onend = () => { setIsPlaying(false); setIsPaused(false); };
    u.onerror = (e) => { if (e.error !== "interrupted") setVoiceError(true); };
    return u;
  }, [synth]);

  const playTrack = useCallback((track) => {
    setVoiceError(false);
    // If same track and paused, just resume instead of restarting
    if (currentTrack?.id === track.id && synth.paused) {
      synth.resume();
      return;
    }
    // If same track and playing, do nothing
    if (currentTrack?.id === track.id && synth.speaking && !synth.paused) {
      return;
    }
    // New track: cancel any existing and start fresh
    synth.cancel();
    setCurrentTrack(track);
    const u = buildUtterance(track.text, stateRef.current.rate, stateRef.current.voiceURI);
    utteranceRef.current = u;
    synth.speak(u);
  }, [currentTrack, synth, buildUtterance]);

  const pause = useCallback(() => {
    if (synth.speaking && !synth.paused) {
      synth.pause();
      setIsPaused(true);
    }
  }, [synth]);

  const resume = useCallback(() => {
    if (synth.paused) {
      synth.resume();
      setIsPaused(false);
    } else if (currentTrack && !synth.speaking) {
      // Fallback: if browser dropped the utterance on pause, restart only if necessary
      const u = buildUtterance(currentTrack.text, rate, voiceURI);
      utteranceRef.current = u;
      synth.speak(u);
    }
  }, [synth, currentTrack, buildUtterance, rate, voiceURI]);

  const stop = useCallback(() => {
    synth.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, [synth]);

  // Change rate/voice live without losing track state
  useEffect(() => {
    if (!currentTrack) return;
    if (synth.speaking || synth.paused) {
      synth.cancel();
      const u = buildUtterance(currentTrack.text, rate, voiceURI);
      utteranceRef.current = u;
      synth.speak(u);
      if (isPaused) synth.pause();
    }
  }, [rate, voiceURI]); // eslint-disable-line

  return (
    <SpeechContext.Provider value={{
      isPlaying, isPaused, currentTrack, voiceError,
      rate, setRate, voiceURI, setVoiceURI,
      playTrack, pause, resume, stop
    }}>
      {children}
    </SpeechContext.Provider>
  );
};

export const useSpeech = () => useContext(SpeechContext);
