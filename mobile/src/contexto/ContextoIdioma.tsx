import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TRADUCOES, IdiomaApp, ChaveTraducao } from '../i18n/traducoes';

const CHAVE_IDIOMA = 'kandonga_app_idioma';

interface ContextoIdiomaTipo {
  idioma: IdiomaApp;
  mudarIdioma: (novo: IdiomaApp) => Promise<void>;
  t: (chave: ChaveTraducao) => string;
}

const ContextoIdioma = createContext<ContextoIdiomaTipo>({
  idioma: 'pt',
  mudarIdioma: async () => {},
  t: (chave) => TRADUCOES.pt[chave],
});

export const ProvedorIdioma: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [idioma, setIdioma] = useState<IdiomaApp>('pt');

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_IDIOMA)
      .then((guardado) => {
        if (guardado === 'pt' || guardado === 'fr' || guardado === 'en') {
          setIdioma(guardado);
        }
      })
      .catch(() => {});
  }, []);

  const mudarIdioma = useCallback(async (novo: IdiomaApp) => {
    setIdioma(novo);
    try {
      await AsyncStorage.setItem(CHAVE_IDIOMA, novo);
    } catch (e) {
      console.warn('Não foi possível guardar o idioma:', e);
    }
  }, []);

  const t = useCallback(
    (chave: ChaveTraducao): string => {
      return TRADUCOES[idioma]?.[chave] ?? TRADUCOES.pt[chave] ?? chave;
    },
    [idioma]
  );

  const valor = useMemo(() => ({ idioma, mudarIdioma, t }), [idioma, mudarIdioma, t]);

  return <ContextoIdioma.Provider value={valor}>{children}</ContextoIdioma.Provider>;
};

export const useIdioma = (): ContextoIdiomaTipo => useContext(ContextoIdioma);
