# 🛡️ Pix Seguro

Protótipo de defesa contra golpes de Pix sob coação: um simulador de app
bancário com motor de risco em tempo real, alerta específico anti-coação
e botão de pânico discreto.

> **A ideia em uma frase:** os bancos protegem o aparelho e a conta de
> destino. Este projeto protege a **pessoa sob pressão**.

## O problema

Golpes de Pix sob coação exploram o desenho atual dos apps bancários:

- Os avisos de segurança são genéricos ("tem certeza que quer enviar?").
  Sob pressão, em chamada com o golpista, a vítima confirma no automático.
- A análise antifraude costuma olhar cada transação isolada. O golpista
  fraciona os valores em vários Pix seguidos justamente para passar por
  baixo dos limites.
- Ferramentas como limite por Wi-Fi seguro ou biometria protegem contra
  celular roubado — mas não ajudam quando a própria vítima, em casa, no
  seu aparelho, está sendo manipulada.
- A vítima não tem uma saída segura: cancelar na tela pode irritar o
  golpista que está olhando ou ouvindo tudo.

## A proposta

Fricção proporcional ao risco, no momento da coação:

### 1. Motor de risco por padrão, não por transação

Cada Pix é pontuado de 0 a 100 por regras explicáveis:

| Regra | Pontos |
|---|---|
| Destinatário novo | +30 |
| Valor acima de R$ 500 | +20 |
| Valor acima de R$ 1.000 | +30 |
| Segundo Pix em menos de 10 minutos | +15 |
| Terceiro Pix em menos de 10 minutos | +35 |
| Horário de madrugada (22h–6h) | +15 |
| Valor maior que metade do saldo | +20 |

Abaixo de 40: risco baixo. Entre 40 e 69: risco médio.
A partir de 70: a defesa dispara. O painel mostra o placar, a barra
de risco e **o motivo de cada ponto** — nada de caixa-preta.

### 2. Alerta específico anti-coação

Em vez de "tem certeza?", a pausa de segurança pergunta:

> "Alguém está te pressionando em uma chamada ou acessando
> seu computador agora?"

A pergunta quebra o roteiro do golpe porque nomeia exatamente o que
está acontecendo com a vítima naquele momento.

### 3. Pânico discreto

Se a pessoa confirma a pressão — ou digita a **senha de pânico** em vez
da senha normal — a conta trava na hora, mas a tela mostra apenas:

> "Serviço temporariamente instável. Tente novamente mais tarde."

Quem estiver olhando vê um erro comum de banco. Nos bastidores, nenhuma
transferência sai.

## Como testar

Abra o `index.html` no navegador e use o painel **Demonstração**:

- **Uso normal** — Pix pequeno para destinatário conhecido: passa direto.
- **Padrão de golpe** — dois Pix já foram enviados para uma chave nova;
  tente enviar o terceiro e veja o alerta anti-coação disparar.
- **Reiniciar** — volta tudo ao estado inicial.

Senhas da demonstração: normal `1234` · pânico `9999`.

## Tecnologias

- HTML5 semântico
- CSS3 (Flexbox, gradientes, sombras, transições)
- JavaScript puro (sem frameworks): estado, eventos, renderização
  dinâmica e regras de detecção

## Decisões e limites

- É um protótipo de conceito: não move dinheiro de verdade nem se
  conecta a nenhum banco.
- A defesa só dispara no **padrão** (repetição + destinatário novo +
  valor), não em todo Pix rápido — fricção demais travaria cliente
  legítimo em emergência.
- O desbloqueio pós-pânico é o problema de desenho mais difícil: fácil
  para a vítima depois, impossível de forçar na hora. Uma trava com
  tempo mínimo é o caminho explorado aqui.

## Próximos passos

- [ ] Tempo de espera progressivo para risco médio
- [ ] Destinatário conhecido após primeiro Pix confirmado com segurança
- [ ] Limite inicial baixo para chave nova, subindo com o tempo
- [ ] Contato de confiança acionado em risco alto
- [ ] Testes automatizados das regras do motor de risco

## Como foi feito

Conceito, regras de detecção e desenho das defesas nasceram de uma
experiência real com esse tipo de golpe. O projeto foi construído passo
a passo como estudo de HTML, CSS e JavaScript, com assistência de IA
na orientação e revisão do código.