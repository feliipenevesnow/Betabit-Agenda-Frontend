import Shepherd from 'shepherd.js'
import 'shepherd.js/dist/css/shepherd.css'
export default function useAgendaTour(contacts, forceRefazerTour) {
    const getOptionsTourTarget = () => {
        if (window.innerWidth >= 640) {
            return { element: '#desktop-view-options', on: 'bottom' };
        } else {
            return { element: '#mobile-options-btn', on: 'left' };
        }
    }
    const runIntroTour = () => {
        if (localStorage.getItem('agenda-tour-visto')) {
            return
        }
        const tour = new Shepherd.Tour({
            defaultStepOptions: {
                cancelIcon: { enabled: true, },
                classes: 'shadow-xl bg-gray-700 text-gray-200',
                scrollTo: { behavior: 'smooth', block: 'center' },
            },
            useModalOverlay: true,
        })
        const hasContacts = contacts.value.length > 0
        const createButtons = (options = { isFirst: false, isLast: false }) => {
            const buttons = []
            buttons.push({ action() { this.cancel() }, classes: 'shepherd-button-cancel', text: 'Sair', })
            if (!options.isFirst) {
                buttons.push({ action() { this.back() }, classes: 'shepherd-button-secondary', text: '← Voltar', })
            }
            if (options.isLast) {
                buttons.push({ action() { this.complete() }, classes: 'shepherd-button-primary', text: 'Entendi!', })
            } else {
                buttons.push({ action() { this.next() }, classes: 'shepherd-button-primary', text: 'Próximo →', })
            }
            return buttons
        }
        tour.addStep({ title: 'Bem-vindo à sua Agenda!', text: 'Este é um tour rápido pelas funcionalidades principais.', buttons: createButtons({ isFirst: true, isLast: false }), })
        tour.addStep({ title: 'Seu Perfil', text: 'Clique aqui para ver seu perfil, refazer o tour ou sair.', attachTo: { element: '#user-menu-btn', on: 'bottom' }, buttons: createButtons({ isFirst: false, isLast: false }), })
        tour.addStep({ title: 'Adicionar Contatos', text: 'Clique aqui para criar um novo contato.', attachTo: { element: '#add-contact-btn', on: 'bottom' }, buttons: createButtons({ isFirst: false, isLast: false }), })
        tour.addStep({ title: 'Buscar', text: 'Use a busca para filtrar seus contatos por nome, email ou telefone.', attachTo: { element: '#search-bar', on: 'bottom' }, buttons: createButtons({ isFirst: false, isLast: false }), })
        const optionsTarget = getOptionsTourTarget();
        tour.addStep({
            title: 'Opções de Visualização e Paginação',
            text: `Use ${optionsTarget.element === '#mobile-options-btn' ? 'a Engrenagem' : 'estes campos'} para alternar entre lista/grid e definir a paginação.`,
            attachTo: optionsTarget,
            buttons: createButtons({ isFirst: false, isLast: !hasContacts }),
        })
        if (hasContacts) {
            tour.addStep({
                title: 'Editar contato',
                text: 'Use este ícone para editar os detalhes de um contato. (Você pode ter que avançar uma página para vê-lo)',
                attachTo: { element: '.first-contact-card [title="Editar"]', on: 'bottom', },
                buttons: createButtons({ isFirst: false, isLast: false }),
            });
            tour.addStep({
                title: 'Apagar contato',
                text: 'E este para apagar. Tenha cuidado! (Você pode ter que avançar uma página para vê-lo)',
                attachTo: { element: '.first-contact-card [title="Apagar"]', on: 'bottom', },
                buttons: createButtons({ isFirst: false, isLast: true }),
            });
        }
        tour.on('complete', () => localStorage.setItem('agenda-tour-visto', 'true'))
        tour.on('cancel', () => localStorage.setItem('agenda-tour-visto', 'true'))
        tour.start()
    }
    return { runIntroTour, forceRefazerTour }
}