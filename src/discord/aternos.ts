import { Client } from "aternos-client";
import { env } from "#env";

export const AternosCliente = new Client(env.ATERNOS_TOKEN);
