// 1. IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES DO REACT NATIVE E EXPO
import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router'; // Sistema de navegação e roteamento do Expo
import AsyncStorage from '@react-native-async-storage/async-storage'; // Armazenamento local para chave/valor (Token JWT)
import BrandLogo from '../components/BrandLogo';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Animated,
} from 'react-native';

// Cálculo de dimensões responsivas para texto com base na largura da tela
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const responsiveFontSize = (size: number) => Math.round(size * (SCREEN_WIDTH / 380));

// Endereço base da API backend em Node.js / Express

// 2. INTERFACE TYPESCRIPT PARA OS DESAFIOS LÓGICOS
interface DesafioLogico {
  id: string;
  icone: string;
  titulo: string;
  descricao: string;
  mensagemMotivacional: string;
  energia: number;
  respostasAceitas?: string[];
}

// 3. BANCO DE DADOS LOCAL DE DESAFIOS (ROTAÇÃO DE 5 QUESTÕES POR DIA DA SEMANA)
const BANCO_LOGICA: DesafioLogico[] = [
  // DOMINGO (Desafios 1 a 5)
  { 
    id: 'dom_1', 
    icone: '🧩', 
    titulo: 'Padrão Numérico', 
    descricao: 'Qual é o próximo número da sequência:\n2 - 4 - 8 - 16 - ?', 
    mensagemMotivacional: 'Reconhecer padrões geométricos é a base do raciocínio lógico.', 
    energia: 15, 
    respostasAceitas: ['32', 'trinta e dois'] 
  },
  { 
    id: 'dom_2', 
    icone: '🔤', 
    titulo: 'Sequência de Letras', 
    descricao: 'A, C, E, G... Pulando uma letra por vez, qual é a próxima?', 
    mensagemMotivacional: 'Saltos de índice rápidos mantêm o raciocínio desperto!', 
    energia: 15, 
    respostasAceitas: ['i', 'letra i'] 
  },
  { 
    id: 'dom_3', 
    icone: '🧮', 
    titulo: 'Cálculo Rápido', 
    descricao: 'Calcule mentalmente:\nQuanto é 15% de 200?', 
    mensagemMotivacional: 'Aritmética básica estimula o córtex pré-frontal.', 
    energia: 15, 
    respostasAceitas: ['30', 'trinta'] 
  },
  { 
    id: 'dom_4', 
    icone: '❓', 
    titulo: 'Charada Enigmática', 
    descricao: 'O que tem chaves, mas não abre portas nem janelas?', 
    mensagemMotivacional: 'O pensamento lateral desmonta conclusões literais!', 
    energia: 20, 
    respostasAceitas: ['piano', 'o piano', 'teclado', 'um teclado', 'um piano'] 
  },
  { 
    id: 'dom_5', 
    icone: '🧠', 
    titulo: 'Memória Ativa', 
    descricao: 'Guarde esta ordem: 4 - 8 - 15 - 16 - 23.\nQual era o terceiro número?', 
    mensagemMotivacional: 'Excelente retenção e foco em memória imediata.', 
    energia: 15, 
    respostasAceitas: ['15', 'quinze'] 
  },

  // SEGUNDA-FEIRA (Desafios 6 a 10)
  { 
    id: 'seg_1', 
    icone: '💡', 
    titulo: 'Enigma da Luz', 
    descricao: 'Se você me tem, quer me compartilhar. Se me compartilha, já não me tem mais. O que sou?', 
    mensagemMotivacional: 'Brilhante dedução de abstração e significado.', 
    energia: 20, 
    respostasAceitas: ['segredo', 'o segredo', 'um segredo'] 
  },
  { 
    id: 'seg_2', 
    icone: '⚡', 
    titulo: 'Multiplicação Instantânea', 
    descricao: 'Quanto é 7 x 8?', 
    mensagemMotivacional: 'Velocidade e exatidão nos fundamentos de cálculo.', 
    energia: 10, 
    respostasAceitas: ['56', 'cinquenta e seis'] 
  },
  { 
    id: 'seg_3', 
    icone: '🕯️', 
    titulo: 'Enigma da Vela', 
    descricao: 'Sou alta quando jovem e baixa quando velha. O que sou?', 
    mensagemMotivacional: 'Pensamento analítico sobre transformações físicas.', 
    energia: 20, 
    respostasAceitas: ['vela', 'a vela', 'uma vela'] 
  },
  { 
    id: 'seg_4', 
    icone: '🔢', 
    titulo: 'Sequência Tripla', 
    descricao: 'Qual o próximo número:\n3 - 9 - 27 - ?', 
    mensagemMotivacional: 'Raciocínio exponencial afiado e veloz.', 
    energia: 15, 
    respostasAceitas: ['81', 'oitenta e um'] 
  },
  { 
    id: 'seg_5', 
    icone: '🕰️', 
    titulo: 'Relógio Lógico', 
    descricao: 'Quantos minutos há em duas horas e meia?', 
    mensagemMotivacional: 'Conversão temporal feita sem esforço!', 
    energia: 15, 
    respostasAceitas: ['150', '150 minutos', 'cento e cinquenta'] 
  },

  // TERÇA-FEIRA (Desafios 11 a 15)
  { 
    id: 'ter_1', 
    icone: '🧱', 
    titulo: 'O Peso do Tijolo', 
    descricao: 'Um tijolo pesa 1 kg mais meio tijolo. Quanto pesa o tijolo inteiro em kg?', 
    mensagemMotivacional: 'Equação de primeiro grau resolvida mentalmente com precisão.', 
    energia: 20, 
    respostasAceitas: ['2', '2 kg', '2kg', 'dois quilos', 'dois'] 
  },
  { 
    id: 'ter_2', 
    icone: '🕳️', 
    titulo: 'O Buraco', 
    descricao: 'Quanto de terra há dentro de um buraco de 2 metros de largura por 2 de profundidade?', 
    mensagemMotivacional: 'Pegadinhas lógicas exigem desapego de premissas falsas.', 
    energia: 15, 
    respostasAceitas: ['nada', 'zero', 'nenhuma', '0'] 
  },
  { 
    id: 'ter_3', 
    icone: '📉', 
    titulo: 'Subtração Descendente', 
    descricao: 'Qual o próximo elemento:\n100 - 85 - 70 - 55 - ?', 
    mensagemMotivacional: 'Subtrações fixas sequenciais executadas com perfeição.', 
    energia: 15, 
    respostasAceitas: ['40', 'quarenta'] 
  },
  { 
    id: 'ter_4', 
    icone: '🌧️', 
    titulo: 'Gotas de Chuva', 
    descricao: 'O que sobe quando a chuva desce?', 
    mensagemMotivacional: 'Associação simbólica e dedução inteligente.', 
    energia: 15, 
    respostasAceitas: ['guarda chuva', 'guarda-chuva', 'o guarda chuva', 'o guarda-chuva'] 
  },
  { 
    id: 'ter_5', 
    icone: '🧮', 
    titulo: 'Divisão Rápida', 
    descricao: 'Quanto é 144 dividido por 12?', 
    mensagemMotivacional: 'Reconhecimento imediato de quadrados perfeitos.', 
    energia: 10, 
    respostasAceitas: ['12', 'doze'] 
  },

  // QUARTA-FEIRA (Desafios 16 a 20)
  { 
    id: 'qua_1', 
    icone: '🌳', 
    titulo: 'Os Galhos da Árvore', 
    descricao: 'Um galho tem 5 maçãs. Você tira 2. Com quantas maçãs você fica?', 
    mensagemMotivacional: 'Atenção redobrada à semântica da pergunta!', 
    energia: 15, 
    respostasAceitas: ['2', 'duas', '2 macas', 'duas maçãs'] 
  },
  { 
    id: 'qua_2', 
    icone: '🔠', 
    titulo: 'Ordem Reversa', 
    descricao: 'Z, Y, X, W... Qual é a próxima letra voltando no alfabeto?', 
    mensagemMotivacional: 'Navegar estruturas invertidas treina a flexibilidade neural.', 
    energia: 15, 
    respostasAceitas: ['v', 'letra v'] 
  },
  { 
    id: 'qua_3', 
    icone: '🚪', 
    titulo: 'Três Portas', 
    descricao: 'Porta 1: chamas. Porta 2: assassinos armados. Porta 3: leões sem comer há 3 anos. Qual a mais segura?', 
    mensagemMotivacional: 'Identificar impossibilidades biológicas desvenda o enigma.', 
    energia: 20, 
    respostasAceitas: ['3', 'porta 3', 'tres', 'terceira', 'a terceira', 'a porta 3'] 
  },
  { 
    id: 'qua_4', 
    icone: '➕', 
    titulo: 'Soma Triangular', 
    descricao: 'Quanto é a soma de todos os números de 1 até 5 (1+2+3+4+5)?', 
    mensagemMotivacional: 'Agilidade somatória progressiva dominada.', 
    energia: 10, 
    respostasAceitas: ['15', 'quinze'] 
  },
  { 
    id: 'qua_5', 
    icone: '👣', 
    titulo: 'Pegadas no Tempo', 
    descricao: 'Quanto mais você tira de mim, maior eu fico. O que sou?', 
    mensagemMotivacional: 'Perfeita interpretação de paradoxos relacionais.', 
    energia: 15, 
    respostasAceitas: ['buraco', 'um buraco', 'o buraco'] 
  },

  // QUINTA-FEIRA (Desafios 21 a 25)
  { 
    id: 'qui_1', 
    icone: '🎯', 
    titulo: 'Alvo Dobrado', 
    descricao: 'Uma planta dobra de tamanho todo dia. Se no 10º dia cobre o lago, em qual dia cobria metade?', 
    mensagemMotivacional: 'Pensamento inverso em crescimento geométrico!', 
    energia: 20, 
    respostasAceitas: ['9', 'nono', 'dia 9', 'nono dia'] 
  },
  { 
    id: 'qui_2', 
    icone: '🔣', 
    titulo: 'Diferença de Metades', 
    descricao: 'Quanto é a metade de 2 mais 2?', 
    mensagemMotivacional: 'Precedência de operadores matemáticos respeitada.', 
    energia: 15, 
    respostasAceitas: ['3', 'tres', 'três'] 
  },
  { 
    id: 'qui_3', 
    icone: '📦', 
    titulo: 'Caixa de Palitos', 
    descricao: 'Quantos lados tem um quadrado?', 
    mensagemMotivacional: 'Fundamento geométrico claro e objetivo.', 
    energia: 10, 
    respostasAceitas: ['4', 'quatro'] 
  },
  { 
    id: 'qui_4', 
    icone: '🌑', 
    titulo: 'Sombra Silenciosa', 
    descricao: 'Eu corro sem pernas e ando sem pés, sigo você sob o sol, mas fujo na escuridão. O que sou?', 
    mensagemMotivacional: 'Dedução lógica rápida por eliminação de atributos.', 
    energia: 15, 
    respostasAceitas: ['sombra', 'a sombra', 'minha sombra'] 
  },
  { 
    id: 'qui_5', 
    icone: '🔢', 
    titulo: 'Série dos Primos', 
    descricao: '2, 3, 5, 7, 11... Qual é o próximo número primo?', 
    mensagemMotivacional: 'Teoria dos números e identificação de divisores em dia!', 
    energia: 20, 
    respostasAceitas: ['13', 'treze'] 
  },

  // SEXTA-FEIRA (Desafios 26 a 30)
  { 
    id: 'sex_1', 
    icone: '🏃', 
    titulo: 'Ultrapassagem na Corrida', 
    descricao: 'Em uma corrida, você ultrapassa o segundo colocado. Em qual posição você fica?', 
    mensagemMotivacional: 'Perspectiva posicional corrigida sem hesitação!', 
    energia: 15, 
    respostasAceitas: ['segundo', 'segunda', '2', '2 lugar', 'segundo lugar'] 
  },
  { 
    id: 'sex_2', 
    icone: '💰', 
    titulo: 'A Moeda e o Troco', 
    descricao: 'Um doce e uma bala custam R$ 1,10. O doce custa R$ 1,00 a mais que a bala. Quanto custa a bala em centavos?', 
    mensagemMotivacional: 'Excelente superação da ilusão cognitiva imediata.', 
    energia: 20, 
    respostasAceitas: ['5', '5 centavos', 'cinco', 'cinco centavos', '0,05'] 
  },
  { 
    id: 'sex_3', 
    icone: '🔄', 
    titulo: 'Inversão Numérica', 
    descricao: 'Se você inverter os dígitos do número 91, quanto sobra se subtrair 19 dele?', 
    mensagemMotivacional: 'Manipulação posicional e aritmética de dois dígitos executada com sucesso.', 
    energia: 15, 
    respostasAceitas: ['0', 'zero'] 
  },
  { 
    id: 'sex_4', 
    icone: '📖', 
    titulo: 'Folhas do Livro', 
    descricao: 'O que tem muitas palavras, mas nunca diz nada por si só?', 
    mensagemMotivacional: 'Excelente decodificação conceitual de objetos cotidianos.', 
    energia: 15, 
    respostasAceitas: ['livro', 'o livro', 'um livro', 'dicionario', 'dicionário'] 
  },
  { 
    id: 'sex_5', 
    icone: '⏱️', 
    titulo: 'Metade de um Quarto', 
    descricao: 'Quanto é a metade de 1/4?', 
    mensagemMotivacional: 'Frações dominadas com facilidade no cálculo mental.', 
    energia: 15, 
    respostasAceitas: ['1/8', 'um oitavo', '0.125', '0,125'] 
  },

  // SÁBADO (Desafios 31 a 35)
  { 
    id: 'sab_1', 
    icone: '🥚', 
    titulo: 'Ovos na Cesta', 
    descricao: 'Há 6 ovos na cesta. 6 pessoas pegam 1 ovo cada. Como sobrou 1 ovo na cesta?', 
    mensagemMotivacional: 'Solução clássica de pensamento divergente!', 
    energia: 20, 
    respostasAceitas: ['com a cesta', 'levou a cesta', 'na cesta', 'a ultima levou a cesta', 'a cesta'] 
  },
  { 
    id: 'sab_2', 
    icone: '🔢', 
    titulo: 'Padrão dos Quadrados', 
    descricao: '1, 4, 9, 16, 25... Qual é o próximo quadrado perfeito?', 
    mensagemMotivacional: 'Reconhecimento instantâneo da série n elevado ao quadrado.', 
    energia: 15, 
    respostasAceitas: ['36', 'trinta e seis'] 
  },
  { 
    id: 'sab_3', 
    icone: '🪞', 
    titulo: 'Reflexo Exato', 
    descricao: 'Olho para você, você olha para mim. Levanto a mão direita, você levanta a esquerda. Quem sou?', 
    mensagemMotivacional: 'Simetria reflexiva identificada de primeira.', 
    energia: 15, 
    respostasAceitas: ['espelho', 'o espelho', 'um espelho', 'meu reflexo'] 
  },
  { 
    id: 'sab_4', 
    icone: '⏰', 
    titulo: 'O Despertador Antigo', 
    descricao: 'Você vai dormir às 8 da noite e ajusta o despertador mecânico para tocar às 9 da manhã. Quantas horas dorme?', 
    mensagemMotivacional: 'Atenção aos limites dos ponteiros de 12 horas.', 
    energia: 20, 
    respostasAceitas: ['1', 'uma', '1 hora', 'uma hora'] 
  },
  { 
    id: 'sab_5', 
    icone: '🏆', 
    titulo: 'Cálculo Triplo Final', 
    descricao: 'Quanto é (6 x 6) + (4 x 4)?', 
    mensagemMotivacional: 'Fechamento da semana lógica com potência aritmética máxima!', 
    energia: 15, 
    respostasAceitas: ['52', 'cinquenta e dois'] 
  }
];

// 4. FUNÇÃO AUXILIAR PARA DETERMINAR OS 5 DESAFIOS DO DIA DA SEMANA
function getDesafiosDoDia(): DesafioLogico[] {
  const hoje = new Date();
  const diaSemana = hoje.getDay(); // Retorna 0 para Domingo, 1 para Segunda, etc.
  const inicio = diaSemana * 5;
  return BANCO_LOGICA.slice(inicio, inicio + 5);
}

// 5. COMPONENTE PRINCIPAL DA TELA DO EXPO
export default function LogicoScreen() {
  const cardAnim = useRef(new Animated.Value(0)).current;
  const [desafios, setDesafios] = useState<DesafioLogico[]>([]);
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [mostrandoRecompensa, setMostrandoRecompensa] = useState(false);
  const [respostaUsuario, setRespostaUsuario] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  // Carrega as 5 questões do dia ao renderizar o componente
  useEffect(() => {
    setDesafios(getDesafiosDoDia());
  }, []);

  useEffect(() => {
    cardAnim.stopAnimation();
    cardAnim.setValue(0);
    const animation = Animated.timing(cardAnim, { toValue: 1, duration: 260, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [etapaAtual, mostrandoRecompensa, cardAnim]);

  if (desafios.length === 0) return null;

  // Evita erros de referência nula durante transições de etapa
  const desafio = desafios[etapaAtual] || null;
  const finalizado = etapaAtual >= desafios.length || !desafio;

  // 6. VALIDAÇÃO LOCAL DA RESPOSTA DIGITADA PELO USUÁRIO
  const concluirDesafio = async () => {
    if (!desafio) return;

    if (desafio.respostasAceitas && desafio.respostasAceitas.length > 0) {
      const textoDigitado = respostaUsuario.trim().toLowerCase();
      const acertou = desafio.respostasAceitas.some((resposta: string) => 
        textoDigitado === resposta.toLowerCase()
      );

      if (!acertou) {
        setMensagemErro('Hum, não é bem isso... Tente de novo! 🤔');
        return;
      }
    }

    setMensagemErro('');
    
    // CORREÇÃO: Envia para o backend ASSIM QUE o usuário acerta a resposta
    try {
      const token = await AsyncStorage.getItem('@token_jwt');

      if (token && desafio) {
        const respostaServidor = await fetch(`${API_URL}/desafios/raciocinio`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            nivel: desafio.titulo,
            tempo_segundos: 10,
            questoes_respondidas: 1,
            acertos: 1,
            erros: 0,
            pontuacao: desafio.energia
          })
        });

        if (respostaServidor.ok) {
          const dadosResposta = await respostaServidor.json();
          console.log('Registro salvo no PostgreSQL com sucesso:', dadosResposta);

          // CORREÇÃO: Atualiza os pontos imediatamente no AsyncStorage para refletir no Dashboard
          const dadosSalvos = await AsyncStorage.getItem('@conta_usuario');
          if (dadosSalvos) {
            const conta = JSON.parse(dadosSalvos);
            conta.pontos = (conta.pontos || 0) + desafio.energia;
            await AsyncStorage.setItem('@conta_usuario', JSON.stringify(conta));
          }
        } else {
          console.error('Erro ao salvar no servidor.');
        }
      }
    } catch (erro) {
      console.error('Erro na requisição:', erro);
    }

    setMostrandoRecompensa(true); // Exibe o card de recompensa e motivação
  };

  // Pula o desafio ativo
  const pularDesafio = () => {
    setRespostaUsuario('');
    setMensagemErro('');
    setMostrandoRecompensa(false);
    setEtapaAtual((prev) => prev + 1);
  };

  // 7. BOTÃO PARA IR PARA O PRÓXIMO DESAFIO
  const irParaProximo = () => {
    setRespostaUsuario('');
    setMensagemErro('');
    setCarregando(false);

    // Transição de estado para o próximo desafio
    if (etapaAtual < desafios.length - 1) {
      setEtapaAtual((prev) => prev + 1);
      setMostrandoRecompensa(false);
    } else {
      setEtapaAtual(desafios.length);
    }
  };

  // 8. RENDERIZAÇÃO DA INTERFACE (JSX)
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4A61D8', '#4A5EC4', '#303E8F']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <StatusBar barStyle="light-content" backgroundColor="#4A5EC4" translucent={false} />

      <SafeAreaView style={styles.safeArea}>
        {/* CABEÇALHO DA TELA */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.btnVoltar} onPress={() => router.back()}>
            <Text style={styles.btnVoltarText}>‹ Voltar</Text>
          </TouchableOpacity>

          <BrandLogo size={50} />

          {!finalizado && (
            <View style={styles.contadorPill}>
              <Text style={styles.contadorTexto}>
                {etapaAtual + 1} de {desafios.length}
              </Text>
            </View>
          )}
        </View>

        <KeyboardAvoidingView 
          style={styles.keyboardContainer} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {!finalizado && desafio ? (
              !mostrandoRecompensa ? (
                /* INTERFACE DO DESAFIO ATIVO */
                <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
                  <View style={styles.header}>
                    <Text style={styles.iconePrincipal}>{desafio.icone}</Text>
                    <Text style={styles.title}>{desafio.titulo}</Text>
                    <Text style={styles.subtitle}>{desafio.descricao}</Text>
                  </View>

                  <View style={styles.bodyCenter}>
                    {desafio.respostasAceitas && (
                      <View style={styles.inputBox}>
                        <TextInput 
                          style={styles.input}
                          placeholder="Digite sua resposta..."
                          placeholderTextColor="rgba(255,255,255,0.6)"
                          value={respostaUsuario}
                          onChangeText={(text) => {
                            setRespostaUsuario(text);
                            setMensagemErro('');
                          }}
                          autoCorrect={false}
                          autoCapitalize="none"
                        />
                        {mensagemErro !== '' && (
                          <Text style={styles.erroText}>{mensagemErro}</Text>
                        )}
                      </View>
                    )}

                    <TouchableOpacity 
                      style={styles.btnAcao} 
                      activeOpacity={0.8} 
                      onPress={concluirDesafio}
                    >
                      <LinearGradient colors={['#4A5EC4', '#303E8F']} style={styles.actionGradient} pointerEvents="none" />
                      <Text style={styles.btnAcaoText}>
                        {desafio.respostasAceitas ? 'Verificar Resposta' : 'Resolvido!'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.btnPular} 
                      activeOpacity={0.6}
                      onPress={pularDesafio}
                    >
                      <Text style={styles.btnPularText}>Pular este desafio ›</Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              ) : (
                /* INTERFACE DE RECOMPENSA E FEEDBACK */
                <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
                  <View style={styles.feedbackBox}>
                    <Text style={styles.iconeRecompensa}>⚡</Text>
                    <Text style={styles.feedbackTitulo}>Brilhante!</Text>
                    <Text style={styles.feedbackMensagem}>
                      "{desafio.mensagemMotivacional}"
                    </Text>

                    <View style={styles.pontosPill}>
                      <Text style={styles.pontosTexto}>+{desafio.energia} Energias</Text>
                    </View>

                    <TouchableOpacity 
                      style={styles.btnContinuar} 
                      activeOpacity={0.8} 
                      onPress={irParaProximo}
                      disabled={carregando}
                    >
                      <LinearGradient colors={['#FFD700', '#FFEAA7']} style={styles.rewardGradient} pointerEvents="none" />
                      {carregando ? (
                        <ActivityIndicator color="#303E8F" />
                      ) : (
                        <Text style={styles.btnContinuarText}>
                          {etapaAtual === desafios.length - 1 ? 'Finalizar Desafios' : 'Próximo Desafio ›'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              )
            ) : (
              /* TELA DE CONCLUSÃO DOS DESAFIOS DO DIA */
              <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
                <View style={styles.feedbackBox}>
                  <Text style={{ fontSize: 56, marginBottom: 15 }}>🧠</Text>
                  <Text style={styles.title}>Mente Afiada!</Text>
                  <Text style={styles.subtitle}>
                    Você completou todos os 5 enigmas lógicos de hoje. Excelente treino mental!
                  </Text>

                  <TouchableOpacity 
                    style={styles.btnAcao} 
                    activeOpacity={0.8}
                    onPress={() => router.replace('/dashboard')}
                  >
                    <LinearGradient colors={['#4A5EC4', '#303E8F']} style={styles.actionGradient} pointerEvents="none" />
                    <Text style={styles.btnAcaoText}>Voltar ao Dashboard</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// 9. ESTILIZAÇÃO COMPLETA (STYLESHEET)
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#4A5EC4', 
  },
  safeArea: {
    flex: 1,
      },
  keyboardContainer: { 
    flex: 1, 
  },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    paddingVertical: 18, 
    paddingHorizontal: '6%',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '5%',
    paddingTop: 10,
    paddingBottom: 10,
  },
  btnVoltar: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  btnVoltarText: { 
    color: '#FFF', 
    fontSize: 14, 
    fontWeight: '700',
  },
  contadorPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  contadorTexto: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(48, 62, 143, 0.38)',
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: 30,
    padding: 22,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: '8%',
    width: '100%',
  },
  iconePrincipal: {
    fontSize: 48,
    marginBottom: 8,
    padding: 12,
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: 'rgba(255,215,0,0.75)',
    backgroundColor: 'rgba(255,215,0,0.13)',
  },
  title: {
    fontSize: Math.min(responsiveFontSize(26), 28),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: Math.min(responsiveFontSize(16), 18),
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  bodyCenter: {
    width: '100%',
    alignItems: 'center',
  },
  inputBox: {
    width: '100%',
    marginBottom: 20,
    alignItems: 'center',
  },
  input: {
    width: '90%',
    maxWidth: 320,
    height: 54,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 25,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.4)',
    color: '#FFF',
    fontSize: 17,
    paddingHorizontal: 18,
    textAlign: 'center',
  },
  erroText: {
    color: '#FFD2D2',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  btnAcao: {
    backgroundColor: '#303E8F',
    width: '85%',
    maxWidth: 290,
    paddingVertical: 16,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#FFD700',
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#1E275E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  btnAcaoText: {
    color: '#FFFFFF',
    fontSize: Math.min(responsiveFontSize(16), 18),
    fontWeight: 'bold',
  },
  btnPular: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  btnPularText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  feedbackBox: {
    alignItems: 'center',
    width: '100%',
  },
  iconeRecompensa: {
    fontSize: 48,
    marginBottom: 8,
  },
  feedbackTitulo: {
    fontSize: Math.min(responsiveFontSize(28), 30),
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  feedbackMensagem: {
    fontSize: Math.min(responsiveFontSize(16), 18),
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  pontosPill: {
    backgroundColor: 'rgba(255, 215, 0, 0.25)',
    paddingVertical: 7,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#FFD700',
    marginBottom: 28,
  },
  pontosTexto: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: '900',
  },
  btnContinuar: {
    backgroundColor: '#FFD700',
    width: '85%',
    maxWidth: 290,
    paddingVertical: 16,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  actionGradient: {
    ...StyleSheet.absoluteFillObject,
    top: 3, left: 3, right: 3, bottom: 3,
    borderRadius: 29,
  },
  rewardGradient: {
    ...StyleSheet.absoluteFillObject,
    top: 3, left: 3, right: 3, bottom: 3,
    borderRadius: 29,
  },
  btnContinuarText: {
    color: '#303E8F',
    fontSize: Math.min(responsiveFontSize(16), 18),
    fontWeight: '900',
  },
});
