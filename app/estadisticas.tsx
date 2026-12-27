import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, Contador, EncabezadoApp, GraficoBarras, GraficoDona, Hoja, Pantalla, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { listarPartidas } from '../src/db/partidas';
import { porDia, resumenGeneral } from '../src/lib/estadisticas';
import { formatearDuracion, hoyISO, porcentaje } from '../src/lib/format';
import { DIFICULTADES } from '../src/lib/juego/minimax';
import { aperturas, humanoContraMaquina } from '../src/lib/juego/partida';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

function Dato({ titulo, valor, texto }: { titulo: string; valor?: number; texto?: string }) {
  return (
    <View className="flex-1 bg-white dark:bg-noche-superficie rounded-tarjeta p-[14px] gap-[2px] shadow-hoja">
      <Text className="text-[12.5px] font-negrita text-gris dark:text-noche-gris">{titulo}</Text>
      {valor != null ? <Contador valor={valor} className="text-[22px] font-extra text-marca dark:text-noche-marca" /> : <Text className="text-[22px] font-extra text-marca dark:text-noche-marca">{texto}</Text>}
    </View>
  );
}

/** Estadísticas de la cuenta: partidas por día, quién gana más, aperturas favoritas y rendimiento contra la máquina. */
export default function Estadisticas() {
  const { usuario } = useSesion();
  const db = useSQLiteContext();
  const [dias, setDias] = useState<7 | 14 | 30>(7);
  const { datos, error, recargar } = useCarga(() => listarPartidas(db, usuario?.id ?? 0, true));

  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Todas las partidas de esta cuenta" onAtras={volver(router)} />;
  if (error) return <Pantalla encabezado={encabezado}><Aviso titulo="No se pudieron calcular" icono="alert-circle" accion="Reintentar" onAccion={recargar} /></Pantalla>;
  if (!datos) return <Pantalla encabezado={encabezado}><Cargando filas={5} /></Pantalla>;
  if (!datos.length) return <Pantalla encabezado={encabezado}><Aviso titulo="Todavía no hay datos" mensaje="Juega unas partidas y aquí verás los gráficos." imagen={imagenes.vacios.estadisticas} accion="Jugar" iconoAccion="game-controller" onAccion={() => router.push('/jugar')} /></Pantalla>;

  const r = resumenGeneral(datos);
  const abre = aperturas(datos);
  const maxAbre = Math.max(1, ...abre);
  const maquina = DIFICULTADES.map((d) => {
    const ps = datos.filter((p) => p.modo === 'maquina' && p.dificultad === d.valor);
    const v = ps.filter((p) => p.resultado === humanoContraMaquina(p)?.ficha).length;
    return { clave: d.valor, etiqueta: d.texto, valor: v, meta: ps.length };
  });

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece className="flex-row gap-[10px]">
        <Dato titulo="Partidas" valor={r.total} />
        <Dato titulo="Duración media" texto={formatearDuracion(r.duracionMedia)} />
      </Aparece>
      <Aparece indice={1} className="flex-row gap-[10px]">
        <Dato titulo="Duelos" valor={r.porModo.duelo} />
        <Dato titulo="Máquina" valor={r.porModo.maquina} />
        <Dato titulo="Torneos" valor={r.porModo.torneo} />
      </Aparece>

      <Aparece indice={2} className="gap-[12px]">
        <TituloSeccion titulo="Partidas por día" />
        <Hoja className="gap-[12px]">
          <Chips<7 | 14 | 30> etiqueta="Período" valor={dias} onCambiar={setDias} opciones={[{ valor: 7, texto: '7 días' }, { valor: 14, texto: '14 días' }, { valor: 30, texto: '30 días' }]} />
          <GraficoBarras barras={porDia(datos, hoyISO(), dias).filter((_, i, l) => dias === 7 || i % Math.ceil(l.length / 10) === 0 || i === l.length - 1)} etiqueta="Partidas por día" />
        </Hoja>
      </Aparece>

      <Rejilla maximo={2} gap={16}>
        <Aparece indice={3} className="gap-[12px]">
          <TituloSeccion titulo="¿Quién gana más?" />
          <Hoja className="items-center gap-[10px]">
            <GraficoDona
              porciones={[
                { clave: 'x', texto: 'Gana X', valor: r.x, color: colores.fichaX },
                { clave: 'o', texto: 'Gana O', valor: r.o, color: colores.fichaO },
                { clave: 'e', texto: 'Empates', valor: r.empates, color: '#f59e0b' },
              ].filter((p) => p.valor)}
              centro={String(r.total)}
              subCentro="partidas"
            />
            <Text className="text-[13.5px] text-tinta dark:text-noche-tinta text-center">X {r.x} · O {r.o} · empates {r.empates}</Text>
            <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center">Quien empieza gana el {porcentaje(r.ventajaInicio)} de las partidas con ganador.</Text>
          </Hoja>
        </Aparece>
        <Aparece indice={4} className="gap-[12px]">
          <TituloSeccion titulo="Aperturas" subtitulo="Dónde cae la primera ficha" />
          <Hoja className="items-center">
            <View className="w-[210px] flex-row flex-wrap gap-[6px]" accessible accessibilityLabel={`Aperturas: centro ${abre[4]}, esquinas ${abre[0] + abre[2] + abre[6] + abre[8]}, bordes ${abre[1] + abre[3] + abre[5] + abre[7]}`}>
              {abre.map((n, i) => (
                <View key={i} className="w-[66px] h-[66px] rounded-[14px] items-center justify-center" style={{ backgroundColor: `rgba(109,40,217,${0.08 + (n / maxAbre) * 0.82})` }}>
                  <Text className={`text-[16px] font-extra ${n / maxAbre > 0.5 ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{n}</Text>
                </View>
              ))}
            </View>
          </Hoja>
        </Aparece>
      </Rejilla>

      <Aparece indice={5} className="gap-[12px]">
        <TituloSeccion titulo="Contra la máquina" subtitulo="Victorias sobre partidas jugadas" />
        <Hoja>
          <GraficoBarras barras={maquina} etiqueta="Victorias contra la máquina por dificultad" />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
