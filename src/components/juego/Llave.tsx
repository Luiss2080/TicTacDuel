import { Ionicons } from "@expo/vector-icons";
import { ScrollView, View } from "react-native";

import type { FilaCruce } from "../../db/torneos";
import { nombreRonda, type Tamano } from "../../lib/juego/torneo";
import { colores } from "../../theme";
import { Text } from "../Texto";
import { Pulsa } from "../ui";
import { AvatarJugador } from "./AvatarJugador";

type Props = {
  cruces: FilaCruce[];
  tamano: Tamano;
  onJugar: (c: FilaCruce) => void;
  terminado: boolean;
};

function Lado({
  nombre,
  icono,
  color,
  gano,
  perdio,
}: {
  nombre: string | null;
  icono: string | null;
  color: string | null;
  gano: boolean;
  perdio: boolean;
}) {
  return (
    <View
      className={`flex-row items-center gap-[8px] px-[10px] py-[8px] ${perdio ? "opacity-45" : ""}`}
    >
      {nombre ? (
        <AvatarJugador icono={icono} color={color} tamano={26} />
      ) : (
        <View className="w-[26px] h-[26px] rounded-[13px] border-[2px] border-dashed border-linea dark:border-noche-linea" />
      )}
      <Text
        className={`flex-1 text-[13.5px] ${gano ? "font-extra text-tinta dark:text-noche-tinta" : "font-negrita text-gris dark:text-noche-gris"}`}
        numberOfLines={1}
      >
        {nombre ?? "Por definir"}
      </Text>
      {gano ? (
        <Ionicons name="checkmark-circle" size={16} color={colores.exito} />
      ) : null}
    </View>
  );
}

/** Llave del torneo por rondas (columnas). Toca un cruce listo para jugarlo. */
export function Llave({ cruces, tamano, onJugar, terminado }: Props) {
  const rondas = [...new Set(cruces.map((c) => c.ronda))];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-[14px] pb-[4px]"
    >
      {rondas.map((r) => {
        const lista = cruces.filter((c) => c.ronda === r);
        return (
          <View key={r} className="w-[210px] gap-[10px]">
            <Text className="text-[13px] font-extra text-marca dark:text-noche-marca uppercase tracking-[0.5px]">
              {nombreRonda(r, tamano)}
            </Text>
            {/* El título queda arriba y los cruces se reparten a lo alto, centrados entre los de la ronda anterior. */}
            <View className="flex-1 gap-[10px] justify-around">
              {lista.map((c) => {
                const listo =
                  !terminado &&
                  c.ganador_id == null &&
                  c.jugador_a != null &&
                  c.jugador_b != null;
                return (
                  <Pulsa
                    key={c.id}
                    onPress={() => listo && onJugar(c)}
                    accessibilityLabel={`${nombreRonda(r, tamano)}: ${c.nombre_a ?? "por definir"} contra ${c.nombre_b ?? "por definir"}${listo ? ", listo para jugar" : ""}`}
                    accessibilityState={{ disabled: !listo }}
                    className={`rounded-[18px] bg-white dark:bg-noche-superficie overflow-hidden border-[2px] ${listo ? "border-marca" : "border-linea dark:border-noche-linea"}`}
                  >
                    <Lado
                      nombre={c.nombre_a}
                      icono={c.icono_a}
                      color={c.color_a}
                      gano={
                        c.ganador_id != null && c.ganador_id === c.jugador_a
                      }
                      perdio={
                        c.ganador_id != null && c.ganador_id !== c.jugador_a
                      }
                    />
                    <View className="h-[1px] bg-linea dark:bg-noche-linea" />
                    <Lado
                      nombre={c.nombre_b}
                      icono={c.icono_b}
                      color={c.color_b}
                      gano={
                        c.ganador_id != null && c.ganador_id === c.jugador_b
                      }
                      perdio={
                        c.ganador_id != null && c.ganador_id !== c.jugador_b
                      }
                    />
                    {listo ? (
                      <View className="flex-row items-center justify-center gap-[6px] bg-marca py-[6px]">
                        <Ionicons
                          name="play"
                          size={14}
                          color={colores.blanco}
                        />
                        <Text className="text-white text-[12.5px] font-extra">
                          {c.serie_id ? "Continuar" : "Jugar"}
                        </Text>
                      </View>
                    ) : null}
                  </Pulsa>
                );
              })}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
