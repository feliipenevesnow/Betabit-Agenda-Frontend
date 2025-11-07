import Shepherd from 'shepherd.js'
import 'shepherd.js/dist/css/shepherd.css'

export default function useAgendaTour(contacts, forceRefazerTour) {
    const getOptionsTourTarget = () => {
        if (window.innerWidth >= 640) {
            return { element: '#desktop-view-options', on: 'bottom' }
        } else {
            return { element: '#mobile-options-btn', on: 'left' }
        }
    }

    const runIntroTour = () => {
        if (localStorage.getItem('agenda-tour-visto')) {
            return
        }

        const tour = new Shepherd.Tour({
            defaultStepOptions: {
                cancelIcon: { enabled: true },
                classes: 'shadow-xl bg-gray-700 text-gray-200',
                scrollTo: { behavior: 'smooth', block: 'center' },
            },
            useModalOverlay: true,
        })

        const hasContacts = contacts.value.length > 0

        const createButtons = (options = { isFirst: false, isLast: false }) => {
            const buttons = []
            buttons.push({
                action() {
                    this.cancel()
                },
                classes: 'shepherd-button-cancel',
                text: 'Sair',
            })
            if (!options.isFirst) {
                buttons.push({
                    action() {
                        this.back()
                    },
                    classes: 'shepherd-button-secondary',
                    text: '← Voltar',
                })
            }
            if (options.isLast) {
                buttons.push({
                    action() {
                        this.complete()
                    },
                    classes: 'shepherd-button-primary',
                    text: 'Entendi!',
                })
            } else {
                buttons.push({
                    action() {
                        this.next()
                    },
                    classes: 'shepherd-button-primary',
                    text: 'Próximo →',
                })
            }
            return buttons
        }

        tour.addStep({
            title: 'Bem-vindo à sua Agenda!',
            text: 'Este é um tour rápido pelas funcionalidades principais.',
            buttons: createButtons({ isFirst: true, isLast: false }),
        })

        tour.addStep({
            title: 'Seu Perfil',
            text: 'Clique aqui para ver seu perfil, refazer o tour ou sair.',
            attachTo: { element: '#user-menu-btn', on: 'bottom' },
            buttons: createButtons(),
        })

        tour.addStep({
            title: 'Adicionar Contatos',
            text: 'Clique aqui para criar um novo contato.',
            attachTo: { element: '#add-contact-btn', on: 'bottom' },
            buttons: createButtons(),
        })

        tour.addStep({
            title: 'Buscar Contatos',
            text: 'Use a busca para filtrar seus contatos por nome, email ou telefone.',
            attachTo: { element: '#search-bar', on: 'bottom' },
            buttons: createButtons(),
        })

        const optionsTarget = getOptionsTourTarget()
        tour.addStep({
            title: 'Visualização e Ordenação',
            text: `Use ${optionsTarget.element === '#mobile-options-btn' ? 'a Engrenagem' : 'estes controles'
                } para alternar entre modos de visualização e ordenar seus contatos.`,
            attachTo: optionsTarget,
            buttons: createButtons(),
        })

        tour.addStep({
            title: '🥇 Modo Prioridade (Padrão)',
            text: `
      • Este é o modo manual.<br>
      • Você pode arrastar e soltar os contatos.<br>
      • A ordem é salva automaticamente.<br>
      • Favoritar ⭐️ não muda a posição.`,
            attachTo: optionsTarget,
            buttons: createButtons(),
        })

        tour.addStep({
            title: '🔠 Modo Nome (A-Z)',
            text: `
      • Ordena automaticamente todos os contatos.<br>
      • Favoritos aparecem primeiro, em ordem alfabética.<br>
      • O arrastar e soltar é desativado.`,
            attachTo: optionsTarget,
            buttons: createButtons(),
        })

        tour.addStep({
            title: '🔠 Modo Nome (Z-A)',
            text: `
      • O mesmo do modo anterior, mas em ordem inversa (Z-A).<br>
      • Favoritos primeiro, depois os demais.<br>
      • O arrastar e soltar também é desativado.`,
            attachTo: optionsTarget,
            buttons: createButtons(),
        })

        if (hasContacts) {
            tour.addStep({
                title: 'Favoritar Contato',
                text: 'Use o ícone ⭐️ para favoritar ou desfavoritar um contato. Isso não muda sua posição no modo Prioridade.',
                attachTo: { element: '.first-contact-card [data-tour-id="favorite-btn"]', on: 'bottom' },
                buttons: createButtons(),
            })

            tour.addStep({
                title: 'Enviar Mensagem no WhatsApp',
                text: 'Clique no ícone do WhatsApp para enviar uma mensagem diretamente para o contato.',
                attachTo: { element: '.first-contact-card [title="WhatsApp"]', on: 'bottom' },
                buttons: createButtons(),
            })

            tour.addStep({
                title: 'Editar Contato',
                text: 'Use o ícone ✏️ para editar os detalhes do contato.',
                attachTo: { element: '.first-contact-card [title="Editar"]', on: 'bottom' },
                buttons: createButtons(),
            })

            tour.addStep({
                title: 'Apagar Contato',
                text: 'Use o ícone 🗑️ para apagar o contato. Você pode desfazer a exclusão por alguns segundos.',
                attachTo: { element: '.first-contact-card [title="Apagar"]', on: 'bottom' },
                buttons: createButtons({ isLast: true }),
            })
        } else {
            tour.addStep({
                title: 'Sem contatos ainda',
                text: 'Adicione um contato para começar a usar sua agenda.',
                buttons: createButtons({ isLast: true }),
            })
        }

        tour.on('complete', () => localStorage.setItem('agenda-tour-visto', 'true'))
        tour.on('cancel', () => localStorage.setItem('agenda-tour-visto', 'true'))

        tour.start()
    }

    return { runIntroTour, forceRefazerTour }
}
