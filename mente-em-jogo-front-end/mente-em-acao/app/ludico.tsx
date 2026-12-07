// 1. IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES DO REACT NATIVE E EXPO
import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router'; // Sistema de roteamento do Expo
import AsyncStorage from '@react-native-async-storage/async-storage'; // Leitura do Token JWT de autenticação
import BrandLogo from '../components/BrandLogo';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  Dimensions,
  ActivityIndicator,
  Animated,
} from 'react-native';

// Cálculo de fontes responsivas
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const responsiveFontSize = (size: number) => Math.round(size * (SCREEN_WIDTH / 380));

// Endereço base da API backend em Node.js / Express

// 2. INTERFACE TYPESCRIPT PARA OS DESAFIOS LÚDICOS
interface DesafioLudico {
  id: string;
  icone: string;
  titulo: string;
  descricao: string;
  mensagemMotivacional: string;
  energia: number;
}

// 3. BANCO DE DADOS LOCAL DE ATIVIDADES LÚDICAS (ROTAÇÃO SEMANAL - 5 POR DIA)
const BANCO_LUDICO: DesafioLudico[] = [
  // DOMINGO (Desafios 1 a 5)
  { 
    id: 'dom_lu1',
    icone: '🤪', 
    titulo: 'Careta no Espelho', 
    descricao: 'Olhe para a tela ou vá até o espelho e faça a careta mais engraçada que conseguir por 10 segundos.',
    mensagemMotivacional: 'Rir de si mesmo é libertador! O riso diminui o estresse e traz leveza imediata.',
    energia: 15
  },
  { 
    id: 'dom_lu2',
    icone: '🎨', 
    titulo: 'Desenho no Ar', 
    descricao: 'Use o dedo indicador para desenhar uma estrela ou um sol bem grande no ar à sua frente.',
    mensagemMotivacional: 'A imaginação transforma qualquer espaço em uma tela em branco!',
    energia: 15
  },
  { 
    id: 'dom_lu3',
    icone: '👽', 
    titulo: 'Palavra Inventada', 
    descricao: 'Invente uma palavra que não existe no dicionário e decida na sua cabeça o que ela significa.',
    mensagemMotivacional: 'Criatividade pura! Quebrar as regras da linguagem diverte o cérebro.',
    energia: 15 
  },
  { 
    id: 'dom_lu4',
    icone: '🧸', 
    titulo: 'Memória de Infância', 
    descricao: 'Lembre-se de um desenho, brinquedo ou brincadeira que você amava na infância e dê um sorriso.',
    mensagemMotivacional: 'Conectar-se com a sua essência leve reabastece seu coração de boas memórias.',
    energia: 20 
  },
  { 
    id: 'dom_lu5',
    icone: '🦸‍♂️', 
    titulo: 'Pose de Super-Herói', 
    descricao: 'Fique de pé com as mãos na cintura, peito erguido e queixo para cima por 15 segundos.',
    mensagemMotivacional: 'A postura corporal molda sua autoconfiança. Você é incrível!',
    energia: 15 
  },

  // SEGUNDA-FEIRA (Desafios 6 a 10)
  { 
    id: 'seg_lu1',
    icone: '🎤', 
    titulo: 'Canto Espontâneo', 
    descricao: 'Cante ou assobie o refrão de uma música alegre que você adora com toda empolgação.',
    mensagemMotivacional: 'A música estimula a dopamina e recarrega seu ânimo na hora!',
    energia: 15 
  },
  { 
    id: 'seg_lu2',
    icone: '✏️', 
    titulo: 'Troca de Mãos', 
    descricao: 'Finja escrever o seu nome no ar usando a mão que você não costuma usar.',
    mensagemMotivacional: 'Desafiar a coordenação motora cria novos caminhos neurais e diverte!',
    energia: 10 
  },
  { 
    id: 'seg_lu3',
    icone: '🐱', 
    titulo: 'Mímica de Animal', 
    descricao: 'Imite o som ou o movimento do seu animal favorito durante 10 segundos.',
    mensagemMotivacional: 'Brincar sem julgamentos desconecta a mente da rotina cansativa.',
    energia: 15 
  },
  { 
    id: 'seg_lu4',
    icone: '🥁', 
    titulo: 'Bateria na Mesa', 
    descricao: 'Bata um ritmo divertido com a ponta dos dedos na mesa como se fosse um baterista.',
    mensagemMotivacional: 'O ritmo desperta o cérebro e descarrega qualquer tensão acumulada!',
    energia: 15 
  },
  { 
    id: 'seg_lu5',
    icone: '🌈', 
    titulo: 'Caçador de Cores', 
    descricao: 'Olhe ao seu redor e encontre rapidamente 3 objetos de cores completamente diferentes.',
    mensagemMotivacional: 'Estimular a percepção visual traz sua atenção para o momento presente com leveza.',
    energia: 15 
  },

  // TERÇA-FEIRA (Desafios 11 a 15)
  { 
    id: 'ter_lu1',
    icone: '🕺', 
    titulo: 'Dancinha Rápida', 
    descricao: 'Balance os ombros e mexa o corpo por 15 segundos no ritmo de uma música mental.',
    mensagemMotivacional: 'Mover o corpo libera endorfina imediata e renova a vitalidade.',
    energia: 20 
  },
  { 
    id: 'ter_lu2',
    icone: '🪄', 
    titulo: 'Objeto Mágico', 
    descricao: 'Olhe para uma caneta ou objeto perto de você e imagine que ele é uma varinha com um superpoder.',
    mensagemMotivacional: 'A capacidade de fantasiar mantém o cérebro flexível e jovem!',
    energia: 15 
  },
  { 
    id: 'ter_lu3',
    icone: '🗣️', 
    titulo: 'Trava-Língua Veloz', 
    descricao: 'Repita três vezes bem rápido em voz alta: "O rato roeu a roupa do rei de Roma".',
    mensagemMotivacional: 'Exercitar a dicção e rir dos tropeços é excelente para a agilidade mental!',
    energia: 15 
  },
  { 
    id: 'ter_lu4',
    icone: '☁️', 
    titulo: 'Formas nas Nuvens', 
    descricao: 'Feche os olhos por um instante e imagine uma nuvem tomando a forma de um animal gigante.',
    mensagemMotivacional: 'Visualização criativa acalma e desperta o lado lúdico do pensamento.',
    energia: 15 
  },
  { 
    id: 'ter_lu5',
    icone: '🎬', 
    titulo: 'Voz de Apresentador', 
    descricao: 'Diga a frase: "Senhoras e senhores, preparem-se para o espetáculo!" com voz de rádio.',
    mensagemMotivacional: 'Explorar tons de voz diferentes estimula a expressividade e a autoconfiança.',
    energia: 15 
  },

  // QUARTA-FEIRA (Desafios 16 a 20)
  { 
    id: 'qua_lu1',
    icone: '✈️', 
    titulo: 'Avião Imaginário', 
    descricao: 'Abra os braços suavemente e incline o corpo de um lado para o outro como um avião voando.',
    mensagemMotivacional: 'Alongar o tronco brincando alivia a postura e traz um sorriso ao rosto.',
    energia: 15 
  },
  { 
    id: 'qua_lu2',
    icone: '🍿', 
    titulo: 'Título de Filme', 
    descricao: 'Se o seu dia de hoje virasse um filme de comédia ou aventura, qual seria o título?',
    mensagemMotivacional: 'Enxergar o próprio cotidiano com humor transforma desafios em histórias divertidas.',
    energia: 15 
  },
  { 
    id: 'qua_lu3',
    icone: '🤖', 
    titulo: 'Modo Robô', 
    descricao: 'Faça movimentos retos e mecânicos com os braços como se fosse um robô futurista.',
    mensagemMotivacional: 'Coordenação corporal divertida acorda a mente em segundos.',
    energia: 15 
  },
  { 
    id: 'qua_lu4',
    icone: '🍕', 
    titulo: 'Receita Maluca', 
    descricao: 'Pense em dois alimentos que nunca se misturam (ex: chocolate com feijão) e invente um nome.',
    mensagemMotivacional: 'A criatividade adora combinações improváveis e inusitadas!',
    energia: 15 
  },
  { 
    id: 'qua_lu5',
    icone: '🌟', 
    titulo: 'Elogio Engraçado', 
    descricao: 'Diga a si mesmo um elogio exagerado e engraçado, como: "Hoje estou mais afiado que raio laser!".',
    mensagemMotivacional: 'Autoestima com pitada de bom humor é o melhor combustível para o dia.',
    energia: 20 
  },

  // QUINTA-FEIRA (Desafios 21 a 25)
  { 
    id: 'qui_lu1',
    icone: '🎭', 
    titulo: 'Troca de Emoção', 
    descricao: 'Sorria bem largo, depois faça cara de mistério, e termine com um piscar de olhos.',
    mensagemMotivacional: 'Mudar expressões faciais relaxa os músculos da face e desanuvia as ideias.',
    energia: 15 
  },
  { 
    id: 'qui_lu2',
    icone: '🚀', 
    titulo: 'Contagem Regressiva', 
    descricao: 'Conte de 5 até 0 em voz alta e, no zero, dê um pulinho ou levante as mãos como um foguete.',
    mensagemMotivacional: 'Pequenas explosões de energia quebram qualquer letargia da rotina.',
    energia: 15 
  },
  { 
    id: 'qui_lu3',
    icone: '🎪', 
    titulo: 'Equilíbrio Num Pé Só', 
    descricao: 'Tente equilibrar-se em um pé só por 10 segundos mantendo o bom humor se desequilibrar.',
    mensagemMotivacional: 'O equilíbrio físico desafia os sentidos e restabelece a concentração.',
    energia: 15 
  },
  { 
    id: 'qui_lu4',
    icone: '👑', 
    titulo: 'Decreto Real', 
    descricao: 'Declare uma lei divertida para hoje, como: "Fica decretado que hoje é proibido reclamar!".',
    mensagemMotivacional: 'Você tem o poder de ditar o clima positivo do seu dia!',
    energia: 20 
  },
  { 
    id: 'qui_lu5',
    icone: '🎸', 
    titulo: 'Air Guitar', 
    descricao: 'Finja tocar uma guitarra imaginária com toda a sua energia durante 10 segundos.',
    mensagemMotivacional: 'Liberar a criatividade através da música imaginária dissipa toda a seriedade pesada.',
    energia: 15 
  },

  // SEXTA-FEIRA (Desafios 26 a 30)
  { 
    id: 'sex_lu1',
    icone: '🦁', 
    titulo: 'Rugido Silencioso', 
    descricao: 'Abra a boca e faça a pose de um leão rugindo, mas sem emitir nenhum som.',
    mensagemMotivacional: 'Alongar a mandíbula alivia as tensões e provoca um riso involuntário.',
    energia: 15 
  },
  { 
    id: 'sex_lu2',
    icone: '🧩', 
    titulo: 'Forma com os Dedos', 
    descricao: 'Junte as duas mãos e crie uma sombra ou formato de óculos usando os dedos indicador e polegar.',
    mensagemMotivacional: 'A coordenação motora fina estimula conexões cerebrais de forma descontraída.',
    energia: 15 
  },
  { 
    id: 'sex_lu3',
    icone: '🎉', 
    titulo: 'Comemoração Antecipada', 
    descricao: 'Dê um pulinho ou vibre com os punhos como se seu time tivesse acabado de marcar um gol!',
    mensagemMotivacional: 'Celebrar ativamente eleva os níveis de energia para fechar a semana em alta.',
    energia: 20 
  },
  { 
    id: 'sex_lu4',
    icone: '🍦', 
    titulo: 'Sabor dos Sonhos', 
    descricao: 'Imagine um sabor de sorvete inacreditável que não existe e pense na cor que ele teria.',
    mensagemMotivacional: 'Sonhar com delícias visuais desperta o prazer sensorial do pensamento.',
    energia: 15 
  },
  { 
    id: 'sex_lu5',
    icone: '🕵️', 
    titulo: 'Olhar de Detetive', 
    descricao: 'Olhe para um canto da sala e tente achar um detalhe ou objeto que você quase nunca repara.',
    mensagemMotivacional: 'A curiosidade lúdica transforma o comum em algo novo e interessante!',
    energia: 15 
  },

  // SÁBADO (Desafios 31 a 35)
  { 
    id: 'sab_lu1',
    icone: '🎈', 
    titulo: 'Encher o Balão', 
    descricao: 'Finja assoprar um balão imaginário com toda a força do ar até ele ficar gigante.',
    mensagemMotivacional: 'Exercício respiratório disfarçado de brincadeira que oxigena todo o corpo.',
    energia: 15 
  },
  { 
    id: 'sab_lu2',
    icone: '🏄‍♂️', 
    titulo: 'Surfista Imaginário', 
    descricao: 'Afaste os pés, curve os joelhos e finja pegar uma onda perfeita no chão da sala.',
    mensagemMotivacional: 'Soltar o corpo no fim de semana desfaz qualquer nó de cansaço acumulado.',
    energia: 20 
  },
  { 
    id: 'sab_lu3',
    icone: '🎩', 
    titulo: 'Truque de Mágica', 
    descricao: 'Pegue uma moeda ou chave imaginária, finja esconder na mão e mostrá-la vazia.',
    mensagemMotivacional: 'A ilusão e o mistério aguçam o encantamento infantil da imaginação.',
    energia: 15 
  },
  { 
    id: 'sab_lu4',
    icone: '📸', 
    titulo: 'Foto Mental', 
    descricao: 'Faça o gesto de uma câmera fotográfica com os dedos e tire uma foto mental de onde você está.',
    mensagemMotivacional: 'Registrar momentos com atenção plena guarda memórias com afeto e presença.',
    energia: 15 
  },
  { 
    id: 'sab_lu5',
    icone: '✨', 
    titulo: 'Chuva de Confetes', 
    descricao: 'Levante os braços e finja jogar confetes dourados para o alto comemorando a sua semana.',
    mensagemMotivacional: 'Você concluiu a jornada lúdica com maestria! O brincar é sagrado.',
    energia: 20 
  }
];

// 4. FUNÇÃO PARA SELECIONAR OS 5 DESAFIOS CORRESPONDENTES AO DIA DA SEMANA
function getDesafiosDoDia(): DesafioLudico[] {
  const hoje = new Date();
  const diaSemana = hoje.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  const inicio = diaSemana * 5;
  return BANCO_LUDICO.slice(inicio, inicio + 5);
}

// 5. COMPONENTE PRINCIPAL DE TELA DO EXPO
export default function LudicoScreen() {
  const cardAnim = useRef(new Animated.Value(0)).current;
  const [desafios, setDesafios] = useState<DesafioLudico[]>([]);
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [mostrandoRecompensa, setMostrandoRecompensa] = useState(false);
  const [carregando, setCarregando] = useState(false);

  // Inicializa o banco do dia vigente no carregamento da tela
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

  // Proteção contra leitura de propriedades em transições de array
  const desafio = desafios[etapaAtual] || null;
  const finalizado = etapaAtual >= desafios.length || !desafio;

  // 6. ENVIO HTTP POST IMEDIATO ASSIM QUE O USUÁRIO CONCLUI A BRINCADEIRA
  const concluirDesafio = async () => {
    if (!desafio) return;

    try {
      const token = await AsyncStorage.getItem('@token_jwt');

      if (token && desafio) {
        // Envia para a rota /desafios/memoria correspondente à trilha lúdica
        const respostaServidor = await fetch(`${API_URL}/desafios/memoria`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            nivel: desafio.titulo,
            tempo_segundos: 10,
            tentativas: 1,
            acertos: 1,
            erros: 0,
            pontuacao: desafio.energia
          })
        });

        if (respostaServidor.ok) {
          const dadosResposta = await respostaServidor.json();
          console.log('Desafio lúdico gravado no PostgreSQL com sucesso:', dadosResposta);

          // Atualiza os pontos imediatamente no AsyncStorage para refletir no Dashboard
          const dadosSalvos = await AsyncStorage.getItem('@conta_usuario');
          if (dadosSalvos) {
            const conta = JSON.parse(dadosSalvos);
            conta.pontos = (conta.pontos || 0) + desafio.energia;
            await AsyncStorage.setItem('@conta_usuario', JSON.stringify(conta));
          }
        } else {
          console.error('Erro ao salvar no servidor lúdico.');
        }
      }
    } catch (erro) {
      console.error('Erro na requisição lúdica:', erro);
    }

    setMostrandoRecompensa(true);
  };

  // Pula a atividade lúdica atual
  const pularDesafio = () => {
    setMostrandoRecompensa(false);
    if (etapaAtual < desafios.length - 1) {
      setEtapaAtual((prev) => prev + 1);
    } else {
      setEtapaAtual(desafios.length);
    }
  };

  // 7. BOTÃO DE IR PARA O PRÓXIMO DESAFIO
  const irParaProximo = () => {
    setCarregando(false);
    // Transição de estado para o próximo desafio lúdico
    if (etapaAtual < desafios.length - 1) {
      setEtapaAtual((prev) => prev + 1);
      setMostrandoRecompensa(false);
    } else {
      setEtapaAtual(desafios.length);
    }
  };

  // 8. RENDERIZAÇÃO DA INTERFACE VISUAL (JSX)
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E06D53', '#C95742', '#9E3A24']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <StatusBar barStyle="light-content" backgroundColor="#E06D53" translucent={false} />

      <SafeAreaView style={styles.safeArea}>
        {/* BARRA SUPERIOR */}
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

        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {!finalizado && desafio ? (
            !mostrandoRecompensa ? (
              /* CARD DE EXIBIÇÃO DA ATIVIDADE LÚDICA */
              <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
                <View style={styles.header}>
                  <Text style={styles.iconePrincipal}>{desafio.icone}</Text>
                  <Text style={styles.title}>{desafio.titulo}</Text>
                  <Text style={styles.subtitle}>{desafio.descricao}</Text>
                </View>

                <View style={styles.bodyCenter}>
                  <TouchableOpacity 
                    style={styles.btnAcao} 
                    activeOpacity={0.8} 
                    onPress={concluirDesafio}
                  >
                    <LinearGradient colors={['#E06D53', '#9E3A24']} style={styles.actionGradient} pointerEvents="none" />
                    <Text style={styles.btnAcaoText}>Fiz e me diverti! ✨</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.btnPular} 
                    activeOpacity={0.7}
                    onPress={pularDesafio}
                  >
                    <Text style={styles.btnPularText}>Pular brincadeira ›</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            ) : (
              /* CARD DE RECOMPENSA E PONTUAÇÃO */
              <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
                <View style={styles.feedbackBox}>
                  <Text style={styles.iconeRecompensa}>🎨</Text>
                  <Text style={styles.feedbackTitulo}>Sensacional!</Text>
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
                    <LinearGradient colors={['#FFEAA7', '#FFD166']} style={styles.rewardGradient} pointerEvents="none" />
                    {carregando ? (
                      <ActivityIndicator color="#9E3A24" />
                    ) : (
                      <Text style={styles.btnContinuarText}>
                        {etapaAtual === desafios.length - 1 ? 'Finalizar Atividades' : 'Próxima Brincadeira ›'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </Animated.View>
            )
          ) : (
            /* TELA FINAL DE AGRADECIMENTO E CONCLUSÃO */
            <Animated.View style={[styles.contentWrapper, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
              <View style={styles.feedbackBox}>
                <Text style={{ fontSize: 56, marginBottom: 15 }}>🎈</Text>
                <Text style={styles.title}>Dia Muito Mais Leve!</Text>
                <Text style={styles.subtitle}>
                  Você concluiu as 5 atividades lúdicas de hoje. Nunca perca a vontade de brincar e criar!
                </Text>

                <TouchableOpacity 
                  style={styles.btnAcao} 
                  activeOpacity={0.8}
                  onPress={() => router.replace('/dashboard')}
                >
                  <LinearGradient colors={['#E06D53', '#9E3A24']} style={styles.actionGradient} pointerEvents="none" />
                  <Text style={styles.btnAcaoText}>Voltar ao Dashboard</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// 9. ESTILIZAÇÃO COMPLETA (STYLESHEET)
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#E06D53', 
  },
  safeArea: {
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
    borderColor: '#FFEAA7',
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
    backgroundColor: 'rgba(158, 58, 36, 0.34)',
    borderWidth: 3,
    borderColor: '#FFEAA7',
    borderRadius: 30,
    padding: 22,
    shadowColor: '#FFEAA7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: '8%',
    width: '100%',
  },
  iconePrincipal: {
    fontSize: 50,
    marginBottom: 8,
    padding: 12,
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: 'rgba(255,234,167,0.75)',
    backgroundColor: 'rgba(255,234,167,0.14)',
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
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  bodyCenter: {
    width: '100%',
    alignItems: 'center',
  },
  btnAcao: {
    backgroundColor: '#9E3A24',
    width: '85%',
    maxWidth: 290,
    paddingVertical: 16,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#FFEAA7',
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#5C1D0F',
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
    color: '#FFEAA7',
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
    backgroundColor: 'rgba(255, 234, 167, 0.25)',
    paddingVertical: 7,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#FFEAA7',
    marginBottom: 28,
  },
  pontosTexto: {
    color: '#FFEAA7',
    fontSize: 15,
    fontWeight: '900',
  },
  btnContinuar: {
    backgroundColor: '#FFEAA7',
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
    color: '#9E3A24',
    fontSize: Math.min(responsiveFontSize(16), 18),
    fontWeight: '900',
  },
});
