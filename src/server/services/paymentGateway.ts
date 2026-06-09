type PaymentRequest = {
  orderId: string;
  amount: number;
  currency: string;
};

type PaymentGatewayResult = {
  gatewayRef: string;
};

const buildGatewayRef = (prefix: string, orderId: string) => {
  return `${prefix}_${orderId}_${Date.now()}`;
};

export const paymentGateway = {
  async authorize({ orderId }: PaymentRequest): Promise<PaymentGatewayResult> {
    return { gatewayRef: buildGatewayRef("auth", orderId) };
  },

  async capture(gatewayRef: string): Promise<PaymentGatewayResult> {
    return { gatewayRef: buildGatewayRef("cap", gatewayRef) };
  },

  async refund(gatewayRef: string): Promise<PaymentGatewayResult> {
    return { gatewayRef: buildGatewayRef("refund", gatewayRef) };
  },
};
