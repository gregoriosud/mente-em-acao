// 1. IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES DO REACT NATIVE E EXPO
import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  StatusBar, 
  Animated, 
  TextInput, 
  Vibration, 
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BrandLogo from '../components/BrandLogo';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const responsiveFontSize = (size: number) => Math.round(size * (SCREEN_WIDTH / 380));

// Endereço base da API backend em Node.js / Express

interface DesafioTerapeutico {
  id: string;
  titulo: string;
  desc: string;
  tipo: 'timer' | 'respiracao' | 'texto';
  tempo?: number;
  ciclosMeta?: number;
  emoji: string;
  mensagemPositiva: string;
}

const BANCO_TERAPEUTICO: DesafioTerapeutico[] = [
  // DOMINGO (Desafios 1 a 5)
  {
    id: 'dom_te1',
    titulo: 'Hidratação Consciente',
    desc: 'Beba um bom gole de água com calma, sentindo a temperatura e o frescor descendo pelo corpo.',
    tipo: 'timer',
    tempo: 10,
    emoji: '💧',
    mensagemPositiva: 'Água é vida! Cada gole renova sua energia e clareia suas ideias.'
  },
  {
    id: 'dom_te2',
    titulo: 'Respiração Serena',
    desc: 'Inspire pelo nariz e solte suavemente pela boca no ritmo do círculo.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '🌸',
    mensagemPositiva: 'Pausa necessária! Seu ritmo desacelera para que sua paz floresça.'
  },
  {
    id: 'dom_te3',
    titulo: 'Soltar as Tensões',
    desc: 'Solte os ombros, destrave os dentes e expire o peso da semana.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🌿',
    mensagemPositiva: 'Corpo relaxado, mente aberta! O descanso constrói grandes resultados.'
  },
  {
    id: 'dom_te4',
    titulo: 'Autoelogio Sincero',
    desc: 'Escreva uma atitude ou qualidade sua da qual você se orgulha hoje.',
    tipo: 'texto',
    emoji: '✨',
    mensagemPositiva: 'Reconhecer seu esforço é o maior ato de gentileza consigo mesmo.'
  },
  {
    id: 'dom_te5',
    titulo: 'Descanso Visual',
    desc: 'Tire os olhos da tela e foque em um ponto distante ou no horizonte por 20 segundos.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🍃',
    mensagemPositiva: 'Novas perspectivas nascem quando nos permitimos olhar além do óbvio.'
  },

  // SEGUNDA-FEIRA (Desafios 6 a 10)
  {
    id: 'seg_te1',
    titulo: 'Respiração Energizante',
    desc: 'Inspire profundamente trazendo foco e solte o ar devagar preparando a mente para o dia.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '☀️',
    mensagemPositiva: 'Um início sereno gera dias muito mais produtivos e leves.'
  },
  {
    id: 'seg_te2',
    titulo: 'Alongamento Suave',
    desc: 'Entrelace os dedos e estique os braços lá no alto, respirando com tranquilidade.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🌱',
    mensagemPositiva: 'Abrir espaço no corpo abre espaço para pensamentos claros.'
  },
  {
    id: 'seg_te3',
    titulo: 'Intenção da Semana',
    desc: 'Escreva uma palavra de intenção para guiar sua mente (ex: Paciência, Foco, Leveza).',
    tipo: 'texto',
    emoji: '🎯',
    mensagemPositiva: 'Definir o rumo interior poupa desgaste mental ao longo da caminhada.'
  },
  {
    id: 'seg_te4',
    titulo: 'Pausa da Postura',
    desc: 'Alinhe as costas no encosto da cadeira, respire fundo e mantenha o queixo paralelo ao chão.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🧘',
    mensagemPositiva: 'Sua coluna sustenta seu dia: cuide dela com pequenos instantes de atenção.'
  },
  {
    id: 'seg_te5',
    titulo: 'Silêncio Restaurador',
    desc: 'Feche os olhos e permaneça em silêncio absoluto até o cronômetro zerar.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🕊️',
    mensagemPositiva: 'No silêncio, a mente se organiza sem nenhum esforço.'
  },

  // TERÇA-FEIRA (Desafios 11 a 15)
  {
    id: 'ter_te1',
    titulo: 'Gratidão em Uma Frase',
    desc: 'Escreva algo simples pelo qual você sente gratidão neste exato momento.',
    tipo: 'texto',
    emoji: '💛',
    mensagemPositiva: 'A gratidão redireciona o olhar para a abundância do agora.'
  },
  {
    id: 'ter_te2',
    titulo: 'Respiração Calmante',
    desc: 'Deixe o ar preencher os pulmões com calma e esvazie lentamente.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '🌊',
    mensagemPositiva: 'Como ondas no mar, o ritmo da respiração acalma o turbilhão mental.'
  },
  {
    id: 'ter_te3',
    titulo: 'Relaxar a Mandíbula',
    desc: 'Abra ligeiramente a boca, separe a língua do céu da boca e relaxe os músculos faciais.',
    tipo: 'timer',
    tempo: 15,
    emoji: '💆',
    mensagemPositiva: 'Destravar a face alivia microtensões que você nem percebia carregar.'
  },
  {
    id: 'ter_te4',
    titulo: 'Foco na Respiração Natural',
    desc: 'Apenas observe o ar entrando e saindo naturalmente pelas narinas.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🌬️',
    mensagemPositiva: 'Presença não exige controle, apenas atenção gentil ao que é.'
  },
  {
    id: 'ter_te5',
    titulo: 'Lembrete Gentil',
    desc: 'Escreva uma frase de encorajamento que você gostaria de ouvir hoje.',
    tipo: 'texto',
    emoji: '💌',
    mensagemPositiva: 'Seja a sua própria fonte de incentivo nos momentos decisivos.'
  },

  // QUARTA-FEIRA (Desafios 16 a 20)
  {
    id: 'qua_te1',
    titulo: 'Alívio no Meio do Dia',
    desc: 'Gire suavemente os punhos e abra e feche as mãos enquanto aguarda.',
    tipo: 'timer',
    tempo: 15,
    emoji: '👐',
    mensagemPositiva: 'Cuidar das suas ferramentas de ação é cuidar do seu futuro.'
  },
  {
    id: 'qua_te2',
    titulo: 'Respiração Diafragma',
    desc: 'Sinta o abdômen expandir na inspiração e recolher suavemente ao soltar.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '🌾',
    mensagemPositiva: 'Respirar com o abdômen sinaliza segurança biológica ao cérebro.'
  },
  {
    id: 'qua_te3',
    titulo: 'Desapego Consciente',
    desc: 'Escreva uma preocupação que você escolhe deixar de lado pelas próximas horas.',
    tipo: 'texto',
    emoji: '🎈',
    mensagemPositiva: 'Nem tudo precisa ser resolvido agora: dê férias à sua mente.'
  },
  {
    id: 'qua_te4',
    titulo: 'Contato com o Solo',
    desc: 'Apoie as solas dos pés firmemente no chão e sinta o suporte da terra por alguns instantes.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🌳',
    mensagemPositiva: 'O enraizamento traz firmeza diante das tempestades diárias.'
  },
  {
    id: 'qua_te5',
    titulo: 'Gole Restaurador',
    desc: 'Beba um copo de água prestando atenção em cada detalhe dessa sensação.',
    tipo: 'timer',
    tempo: 10,
    emoji: '🥤',
    mensagemPositiva: 'Pequenos rituais de autocuidado sustentam grandes jornadas.'
  },

  // QUINTA-FEIRA (Desafios 21 a 25)
  {
    id: 'qui_te1',
    titulo: 'Respiração Equilibrada',
    desc: 'Acompanhe a pulsação do círculo, sincronizando corpo e mente.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '☯️',
    mensagemPositiva: 'O equilíbrio não é ausência de movimento, mas estabilidade no fluxo.'
  },
  {
    id: 'qui_te2',
    titulo: 'Giro Suave do Pescoço',
    desc: 'Faça giros lentos com a cabeça para um lado e para o outro, aliviando a nuca.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🧘‍♂️',
    mensagemPositiva: 'A flexibilidade no corpo reflete em maior flexibilidade nos pensamentos.'
  },
  {
    id: 'qui_te3',
    titulo: 'Vitória do Dia',
    desc: 'Escreva uma tarefa concluída ou pequeno progresso que você conquistou hoje.',
    tipo: 'texto',
    emoji: '🏆',
    mensagemPositiva: 'Todo grande castelo é erguido de um tijolo por vez: valorize seu tijolo!'
  },
  {
    id: 'qui_te4',
    titulo: 'Pausa nos Julgamentos',
    desc: 'Respire fundo e repita mentalmente: "Estou fazendo o meu melhor hoje".',
    tipo: 'timer',
    tempo: 15,
    emoji: '🤍',
    mensagemPositiva: 'Autocompaixão é o terreno fértil onde floresce o crescimento sustentável.'
  },
  {
    id: 'qui_te5',
    titulo: 'Afastar o Olhar',
    desc: 'Olhe para uma planta, janela ou espaço aberto, deixando os olhos descansarem.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🌺',
    mensagemPositiva: 'Olhar para a natureza recalibra nosso ritmo biológico interno.'
  },

  // SEXTA-FEIRA (Desafios 26 a 30)
  {
    id: 'sex_te1',
    titulo: 'Respiração de Alívio',
    desc: 'Inspire fundo e solte todo o ar num longo suspiro pela boca.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '🌬️',
    mensagemPositiva: 'Suspirar é a forma biológica do corpo de reajustar o sistema nervoso.'
  },
  {
    id: 'sex_te2',
    titulo: 'Celebrar a Semana',
    desc: 'Escreva qual foi o momento mais prazeroso ou gratificante dos seus últimos dias.',
    tipo: 'texto',
    emoji: '🎉',
    mensagemPositiva: 'Fixar memórias boas treina seu cérebro para notar a beleza ao redor.'
  },
  {
    id: 'sex_te3',
    titulo: 'Soltar as Mãos',
    desc: 'Sacuda suavemente as mãos e os braços ao lado do corpo para descarregar o estresse.',
    tipo: 'timer',
    tempo: 15,
    emoji: '✨',
    mensagemPositiva: 'Energia em movimento dissipa qualquer sensação de cansaço estagnado.'
  },
  {
    id: 'sex_te4',
    titulo: 'Acolher a Lentidão',
    desc: 'Permaneça sem se apressar, sentindo apenas os batimentos do seu peito.',
    tipo: 'timer',
    tempo: 20,
    emoji: '🕯️',
    mensagemPositiva: 'Desacelerar é um ato de sabedoria em um mundo que corre sem rumo.'
  },
  {
    id: 'sex_te5',
    titulo: 'Autoabraço Consciente',
    desc: 'Coloque as mãos sobre os ombros opostos e aperte suavemente sentindo apoio.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🤗',
    mensagemPositiva: 'Você chegou até aqui com integridade e força. Orgulhe-se de si!'
  },

  // SÁBADO (Desafios 31 a 35)
  {
    id: 'sab_te1',
    titulo: 'Abertura Peitoral',
    desc: 'Puxe os cotovelos para trás, abra bem o peito e faça 3 respirações lentas.',
    tipo: 'timer',
    tempo: 15,
    emoji: '☀️',
    mensagemPositiva: 'Peito aberto reflete coragem e receptividade para tudo que a vida reserva.'
  },
  {
    id: 'sab_te2',
    titulo: 'Respiração Flor e Vela',
    desc: 'Imagine cheirar uma flor na inspiração e assoprar uma vela na expiração.',
    tipo: 'respiracao',
    ciclosMeta: 4,
    emoji: '🌷',
    mensagemPositiva: 'Imagens mentais suaves transformam o ato de respirar em cura e arte.'
  },
  {
    id: 'sab_te3',
    titulo: 'Sonho ou Projeto Querido',
    desc: 'Escreva um objetivo ou sonho leve que você gostaria de nutrir com carinho.',
    tipo: 'texto',
    emoji: '🌠',
    mensagemPositiva: 'Sonhar acordado dá cor e propósito para a nossa jornada humana.'
  },
  {
    id: 'sab_te4',
    titulo: 'Imersão no Agora',
    desc: 'Feche os olhos e identifique 3 sons diferentes no ambiente ao seu redor.',
    tipo: 'timer',
    tempo: 20,
    emoji: '👂',
    mensagemPositiva: 'A escuta atenta ancora você diretamente na realidade viva do presente.'
  },
  {
    id: 'sab_te5',
    titulo: 'Bênção de Paz',
    desc: 'Coloque a mão sobre o coração, feche os olhos e deseje paz e bem-estar para si.',
    tipo: 'timer',
    tempo: 15,
    emoji: '🕊️',
    mensagemPositiva: 'Você completou os cuidados da sua mente nesta semana com honra e amor!'
  }
];

function getDesafiosDoDia(): DesafioTerapeutico[] {
  const hoje = new Date();
  const diaSemana = hoje.getDay(); 
  const inicio = diaSemana * 5;
  return BANCO_TERAPEUTICO.slice(inicio, inicio + 5);
}

export default function TerapeuticoScreen() {
  const [desafios, setDesafios] = useState<DesafioTerapeutico[]>(() => getDesafiosDoDia());
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [exibindoMensagem, setExibindoMensagem] = useState(false);
  const [carregandoApi, setCarregandoApi] = useState(false);

  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [timerRodando, setTimerRodando] = useState(false);

  const animCircle = useRef(new Animated.Value(1)).current;
  const [faseRespiracao, setFaseRespiracao] = useState<'Parado' | 'Inspire suavemente...' | 'Solte com calma...'>('Parado');
  const [ciclos, setCiclos] = useState(0);
  const respirandoRef = useRef(false);

  const [textoResposta, setTextoResposta] = useState('');

  const enviarDadosParaBackend = async (desafioItem: DesafioTerapeutico, textoObservacao: string) => {
    try {
      setCarregandoApi(true);
      const token = await AsyncStorage.getItem('@token_jwt');

      if (token && desafioItem) {
        await fetch(`${API_URL}/desafios/terapeutico`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            nome_exercicio: desafioItem.titulo,
            tempo_duracao_segundos: desafioItem.tempo || 15,
            nivel_estresse_autorreferido: 2,
            observacao_terapeuta: textoObservacao.trim() || 'Exercício concluído com calma'
          })
        });
      }

      const dadosSalvos = await AsyncStorage.getItem('@conta_usuario');
      if (dadosSalvos) {
        const conta = JSON.parse(dadosSalvos);
        conta.pontos = (conta.pontos || 0) + 20;
        await AsyncStorage.setItem('@conta_usuario', JSON.stringify(conta));
      }

      setCarregandoApi(false);
    } catch (e) {
      console.log('Erro ao salvar dados terapêuticos:', e);
      setCarregandoApi(false);
    }
  };

  // FUNÇÃO GLOBAL DE PULAR O DESAFIO (Disponível em qualquer tipo)
  const pularDesafio = () => {
    pararRespiracao();
    setTimerRodando(false);
    setSegundosRestantes(0);
    setTextoResposta('');
    setExibindoMensagem(false);

    if (etapaAtual < desafios.length - 1) {
      setEtapaAtual((prev) => prev + 1);
    } else {
      setEtapaAtual(desafios.length);
    }
  };

  const finalizarDesafioAtual = () => {
    pararRespiracao();
    setTimerRodando(false);
    setSegundosRestantes(0);
    setExibindoMensagem(true);
  };

  const irParaProximaEtapa = async () => {
    const desafioAtual = desafios[etapaAtual];
    
    if (desafioAtual) {
      await enviarDadosParaBackend(desafioAtual, textoResposta);
    }

    setTextoResposta('');
    setExibindoMensagem(false);
    setEtapaAtual((prev) => prev + 1);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (timerRodando && segundosRestantes > 0) {
      interval = setInterval(() => setSegundosRestantes((s) => s - 1), 1000);
    } else if (timerRodando && segundosRestantes === 0) {
      setTimerRodando(false);
      Vibration.vibrate([0, 60, 80]);
      finalizarDesafioAtual();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRodando, segundosRestantes]);

  const iniciarTimer = (tempo: number) => {
    setSegundosRestantes(tempo);
    setTimerRodando(true);
  };

  const iniciarRespiracao = () => {
    respirandoRef.current = true;
    setCiclos(0);
    executarCiclo(0);
  };

  const executarCiclo = (contador: number) => {
    if (!respirandoRef.current) return;
    const desafio = desafios[etapaAtual];
    const meta = desafio ? (desafio.ciclosMeta ?? 4) : 4;
    
    if (contador >= meta) {
      setFaseRespiracao('Parado');
      respirandoRef.current = false;
      finalizarDesafioAtual();
      return;
    }

    setFaseRespiracao('Inspire suavemente...');
    Vibration.vibrate(30);
    Animated.timing(animCircle, {
      toValue: 1.4,
      duration: 3500,
      useNativeDriver: true,
    }).start(() => {
      if (!respirandoRef.current) return;
      setFaseRespiracao('Solte com calma...');
      Vibration.vibrate(30);
      Animated.timing(animCircle, {
        toValue: 1.0,
        duration: 3500,
        useNativeDriver: true,
      }).start(() => {
        const proximo = contador + 1;
        setCiclos(proximo);
        executarCiclo(proximo);
      });
    });
  };

  const pararRespiracao = () => {
    respirandoRef.current = false;
    animCircle.stopAnimation();
    Animated.timing(animCircle, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    setFaseRespiracao('Parado');
  };

  if (!desafios || desafios.length === 0) {
    return null;
  }

  const desafioAtual = desafios[etapaAtual];
  const finalizado = etapaAtual >= desafios.length;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7C67B9', '#624F9F', '#52438F']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <StatusBar barStyle="light-content" backgroundColor="#7C67B9" translucent={false} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity 
            style={styles.btnVoltar} 
            onPress={() => {
              pararRespiracao();
              router.back();
            }}
          >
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
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {!finalizado ? (
              !exibindoMensagem ? (
                <View style={styles.contentWrapper}>
                  <View style={styles.header}>
                    <Text style={styles.emojiPrincipal}>{desafioAtual.emoji}</Text>
                    <Text style={styles.title}>{desafioAtual.titulo}</Text>
                    <Text style={styles.subtitle}>{desafioAtual.desc}</Text>
                  </View>

                  <View style={styles.bodyCenter}>
                    {desafioAtual.tipo === 'timer' && (
                      <View style={styles.centerItem}>
                        <Text style={styles.timerDisplay}>
                          {segundosRestantes > 0 ? `${segundosRestantes}s` : `${desafioAtual.tempo ?? 15}s`}
                        </Text>

                        {!timerRodando ? (
                          <TouchableOpacity 
                            style={styles.btnAcao} 
                            activeOpacity={0.8}
                            onPress={() => iniciarTimer(desafioAtual.tempo ?? 15)}
                          >
                            <LinearGradient colors={['#7C67B9', '#52438F']} style={styles.actionGradient} pointerEvents="none" />
                            <Text style={styles.btnAcaoText}>Iniciar Momento</Text>
                          </TouchableOpacity>
                        ) : (
                          <Text style={styles.statusDica}>Aproveite esse instante com calma...</Text>
                        )}
                      </View>
                    )}

                    {desafioAtual.tipo === 'respiracao' && (
                      <View style={styles.centerItem}>
                        <Animated.View style={[styles.circuloRespira, { transform: [{ scale: animCircle }] }]}>
                          <Text style={{ fontSize: 36 }}>🌬️</Text>
                        </Animated.View>

                        <Text style={styles.faseTexto}>{faseRespiracao}</Text>
                        <Text style={styles.ciclosTexto}>Ciclos: {ciclos} de {desafioAtual.ciclosMeta ?? 4}</Text>

                        {faseRespiracao === 'Parado' ? (
                          <TouchableOpacity 
                            style={styles.btnAcao} 
                            activeOpacity={0.8}
                            onPress={iniciarRespiracao}
                          >
                            <LinearGradient colors={['#7C67B9', '#52438F']} style={styles.actionGradient} pointerEvents="none" />
                            <Text style={styles.btnAcaoText}>Começar Respiração</Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity 
                            style={[styles.btnAcao, { backgroundColor: '#E07A5F' }]} 
                            activeOpacity={0.8}
                            onPress={pararRespiracao}
                          >
                            <LinearGradient colors={['#E07A5F', '#9E3A24']} style={styles.actionGradient} pointerEvents="none" />
                            <Text style={styles.btnAcaoText}>Pausar</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )}

                    {desafioAtual.tipo === 'texto' && (
                      <View style={styles.centerItem}>
                        <TextInput 
                          style={styles.textInputArea}
                          multiline
                          numberOfLines={3}
                          placeholder="Ex: Ter tido paciência, ter me dedicado aos estudos..."
                          placeholderTextColor="rgba(255,255,255,0.6)"
                          value={textoResposta}
                          onChangeText={setTextoResposta}
                        />

                        <TouchableOpacity 
                          style={[styles.btnAcao, !textoResposta.trim() && { opacity: 0.5 }]} 
                          disabled={!textoResposta.trim()}
                          activeOpacity={0.8}
                          onPress={finalizarDesafioAtual}
                        >
                          <LinearGradient colors={['#7C67B9', '#52438F']} style={styles.actionGradient} pointerEvents="none" />
                          <Text style={styles.btnAcaoText}>Concluir Desafio</Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* BOTÃO DE PULAR EXERCÍCIO VISÍVEL EM QUALQUER TIPO */}
                    <TouchableOpacity 
                      style={styles.btnPular} 
                      activeOpacity={0.7}
                      onPress={pularDesafio}
                    >
                      <Text style={styles.btnPularText}>Pular exercício ›</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.contentWrapper}>
                  <View style={styles.mensagemPositivaBox}>
                    <Text style={styles.mensagemEmoji}>✨</Text>
                    <Text style={styles.mensagemTitulo}>Muito bem!</Text>
                    <Text style={styles.mensagemTexto}>
                      "{desafioAtual.mensagemPositiva}"
                    </Text>

                    <TouchableOpacity 
                      style={styles.btnAcao} 
                      activeOpacity={0.8}
                      onPress={irParaProximaEtapa}
                      disabled={carregandoApi}
                    >
                      <LinearGradient colors={['#7C67B9', '#52438F']} style={styles.actionGradient} pointerEvents="none" />
                      {carregandoApi ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.btnAcaoText}>Próximo Desafio ›</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )
            ) : (
              <View style={styles.contentWrapper}>
                <View style={styles.mensagemPositivaBox}>
                  <Text style={{ fontSize: 56, marginBottom: 15 }}>🕊️</Text>
                  <Text style={styles.title}>Jornada Completa!</Text>
                  <Text style={styles.subtitle}>
                    Você dedicou um tempo valioso para cuidar da sua mente hoje. Parabéns pela consistência!
                  </Text>

                  <TouchableOpacity 
                    style={styles.btnAcao} 
                    activeOpacity={0.8}
                    onPress={() => router.replace('/dashboard')}
                  >
                    <LinearGradient colors={['#7C67B9', '#52438F']} style={styles.actionGradient} pointerEvents="none" />
                    <Text style={styles.btnAcaoText}>Voltar ao Início</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#7C67B9' },
  safeArea: {
    flex: 1,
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
  btnVoltarText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  contadorPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFEAA7',
  },
  contadorTexto: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: '6%',
  },
  contentWrapper: {
    width: '100%', maxWidth: 400, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(82, 67, 143, 0.34)', borderWidth: 3, borderColor: '#FFEAA7',
    borderRadius: 30, padding: 22, shadowColor: '#FFEAA7', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22, shadowRadius: 14, elevation: 8,
  },
  header: { alignItems: 'center', marginBottom: '8%', width: '100%' },
  emojiPrincipal: {
    fontSize: 48, marginBottom: 8, padding: 12, overflow: 'hidden', borderRadius: 28,
    borderWidth: 2.5, borderColor: 'rgba(255,234,167,0.75)', backgroundColor: 'rgba(255,234,167,0.13)',
  },
  title: {
    fontSize: Math.min(responsiveFontSize(26), 28),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: Math.min(responsiveFontSize(15), 17),
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: 8,
  },
  bodyCenter: { width: '100%', alignItems: 'center' },
  centerItem: { width: '100%', alignItems: 'center' },
  timerDisplay: {
    fontSize: Math.min(responsiveFontSize(64), 74),
    fontWeight: 'bold',
    color: '#EAF2FF',
    marginBottom: 25,
    textAlign: 'center',
  },
  statusDica: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontStyle: 'italic', marginTop: 16 },
  btnAcao: {
    backgroundColor: '#52438F',
    width: '85%',
    maxWidth: 290,
    paddingVertical: 16,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#FFEAA7',
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#36286A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  actionGradient: {
    ...StyleSheet.absoluteFillObject,
    top: 3, left: 3, right: 3, bottom: 3,
    borderRadius: 29,
  },
  btnAcaoText: { color: '#FFFFFF', fontSize: Math.min(responsiveFontSize(16), 18), fontWeight: 'bold' },
  btnPular: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  btnPularText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  circuloRespira: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 3,
    borderColor: '#FFEAA7',
    shadowColor: '#FFEAA7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  faseTexto: { color: '#FFF', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  ciclosTexto: { color: '#FFEAA7', fontSize: 13, fontWeight: 'bold', marginBottom: 24 },
  textInputArea: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    color: '#FFF',
    padding: 16,
    fontSize: 15,
    minHeight: 100,
    width: '90%',
    maxWidth: 320,
    textAlignVertical: 'top',
    marginBottom: 25,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  mensagemPositivaBox: {
    alignItems: 'center', width: '100%', padding: 18, borderRadius: 24,
    borderWidth: 2.5, borderColor: 'rgba(255,234,167,0.7)', backgroundColor: 'rgba(255,255,255,0.08)',
  },
  mensagemEmoji: { fontSize: 48, marginBottom: 10 },
  mensagemTitulo: {
    fontSize: Math.min(responsiveFontSize(26), 28),
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  mensagemTexto: {
    fontSize: Math.min(responsiveFontSize(16), 18),
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 25,
    fontStyle: 'italic',
    marginBottom: 28,
    paddingHorizontal: 12,
  },
});
