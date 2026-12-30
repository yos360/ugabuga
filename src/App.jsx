const EnglishHolidays = lazy(() => import('./en/EnglishHolidays'))
const EnglishHanukkah = lazy(() => import('./en/EnglishHanukkah'))
const EnglishHolidayColoring = lazy(() => import('./en/EnglishHolidays').then(m => ({default: m.EnglishHolidayColoring})))
const EnglishAlphabet = lazy(() => import('./en/EnglishAlphabet'))
import { BrowserRouter, useLocation, Routes, Route, Navigate } from 'react-router-dom'
import { NavigationHistoryProvider } from './components/layout/NavigationHistory'
import { HelmetProvider } from 'react-helmet-async'
import Layout from './components/layout/Layout'
import PageErrorBoundary from './components/layout/PageErrorBoundary'
import { MINI_SLUGS } from './pages/tools/mini/routes'
const TravelOffline = lazy(() => import('./travel/TravelOffline'))
const TravelPlay = lazy(() => import('./travel/TravelPlay'))
const TravelKit = lazy(() => import('./travel/TravelPrintables').then(m => ({ default: m.TravelKit })))
const TravelBingo = lazy(() => import('./travel/TravelPrintables').then(m => ({ default: m.TravelBingo })))
const TravelPassport = lazy(() => import('./travel/TravelPrintables').then(m => ({ default: m.TravelPassport })))
const TravelJournal = lazy(() => import('./travel/TravelPrintables').then(m => ({ default: m.TravelJournal })))
const TravelSurprises = lazy(() => import('./travel/TravelPrintables').then(m => ({ default: m.TravelSurprises })))
const TravelTalk = lazy(() => import('./travel/TravelTalkListen').then(m => ({ default: m.TravelTalk })))
const TravelListen = lazy(() => import('./travel/TravelTalkListen').then(m => ({ default: m.TravelListen })))
const TravelRadio = lazy(() => import('./travel/TravelRadio').then(m => ({ default: m.TravelRadio })))
const TravelCountdown = lazy(() => import('./travel/TravelTools').then(m => ({ default: m.TravelCountdown })))
const TravelPacking = lazy(() => import('./travel/TravelTools').then(m => ({ default: m.TravelPacking })))
const TravelWaiting = lazy(() => import('./travel/TravelTools').then(m => ({ default: m.TravelWaiting })))
const ToddlerFlight = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.ToddlerFlight })))
const LongFlight = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.LongFlight })))
const LongCarRide = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.LongCarRide })))
const CarryOnKids = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.CarryOnKids })))
const FlyingBaby = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.FlyingBaby })))
const CampingKids = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.CampingKids })))
const JerusalemKids = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.JerusalemKids })))
const CarSickness = lazy(() => import('./travel/TravelGuides').then(m => ({ default: m.CarSickness })))
const EnglishTravelHub = lazy(() => import('./en/travel/EnglishTravelPage'))
const EnglishTravelKit = lazy(() => import('./en/travel/EnglishTravelPrintables').then(m => ({ default: m.EnglishTravelKit })))
const EnglishTravelBingo = lazy(() => import('./en/travel/EnglishTravelPrintables').then(m => ({ default: m.EnglishTravelBingo })))
const EnglishTravelPassport = lazy(() => import('./en/travel/EnglishTravelPrintables').then(m => ({ default: m.EnglishTravelPassport })))
const EnglishTravelJournal = lazy(() => import('./en/travel/EnglishTravelPrintables').then(m => ({ default: m.EnglishTravelJournal })))
const EnglishTravelPacking = lazy(() => import('./en/travel/EnglishTravelTools').then(m => ({ default: m.EnglishTravelPacking })))
const EnglishTravelRadio = lazy(() => import('./en/travel/EnglishTravelRadio').then(m => ({ default: m.EnglishTravelRadio })))
const EnglishTravelListen = lazy(() => import('./en/travel/EnglishTravelTalkListen').then(m => ({ default: m.EnglishTravelListen })))
const EnglishTravelTalk = lazy(() => import('./en/travel/EnglishTravelTalkListen').then(m => ({ default: m.EnglishTravelTalk })))
const EnglishTravelOffline = lazy(() => import('./en/travel/EnglishTravelOffline'))
const EnglishTravelPlay = lazy(() => import('./en/travel/EnglishTravelPlay'))
const EnglishTravelCountdown = lazy(() => import('./en/travel/EnglishTravelCountdown').then(m => ({ default: m.EnglishTravelCountdown })))
const EnglishTravelSurprises = lazy(() => import('./en/travel/EnglishTravelPrintables').then(m => ({ default: m.EnglishTravelSurprises })))
const EnglishTravelWaiting = lazy(() => import('./en/travel/EnglishTravelTools').then(m => ({ default: m.EnglishTravelWaiting })))
const EnglishToddlerFlight = lazy(() => import('./en/travel/EnglishTravelGuides').then(m => ({ default: m.EnglishToddlerFlight })))
const EnglishLongCarRide = lazy(() => import('./en/travel/EnglishTravelGuides').then(m => ({ default: m.EnglishLongCarRide })))
const EnglishCarryOnKids = lazy(() => import('./en/travel/EnglishTravelGuides').then(m => ({ default: m.EnglishCarryOnKids })))
const EnglishFlyingBaby = lazy(() => import('./en/travel/EnglishTravelGuides').then(m => ({ default: m.EnglishFlyingBaby })))
const EnglishCarSickness = lazy(() => import('./en/travel/EnglishTravelGuides').then(m => ({ default: m.EnglishCarSickness })))
const TravelHub = lazy(() => import('./travel/TravelPage'))
const Home = lazy(() => import('./pages/Home'))
const HubPage = lazy(() => import('./pages/HubPage'))
const RecommendedHub = lazy(() => import('./pages/recommended/RecommendedPages'))
const RecommendedGuide = lazy(() => import('./pages/recommended/RecommendedPages').then(m => ({ default: m.RecommendedGuide })))
const BugaPedia = lazy(() => import('./pages/classroom/BugaPedia'))
const ClassRoster = lazy(() => import('./pages/classroom/ClassRoster'))
const ClassElections = lazy(() => import('./pages/tools/ClassElections'))
const RoadSafetyWeek = lazy(() => import('./pages/RoadSafetyWeek'))
const SigdSpecialEd = lazy(() => import('./pages/SigdSpecialEd'))
const PreschoolMathGames = lazy(() => import('./pages/PreschoolMathGames'))
const PurimCostumes = lazy(() => import('./pages/holidays/PurimCostumes'))
const PurimCostumesAudience = lazy(() => import('./pages/holidays/PurimCostumesAudience'))
import { lazy, Suspense } from 'react'

const IsraeliIcons = lazy(() => import('./emoji/IsraeliIcons'))
const EmojiLibrary = lazy(() => import('./emoji/EmojiPages'))
const EmojiSituation = lazy(() => import('./emoji/EmojiPages').then(m => ({ default: m.EmojiSituation })))
const BmiCalculator = lazy(() => import('./pages/tools/LearningCalculators').then(m => ({ default: m.BmiCalculator })))
const FractionCalculator = lazy(() => import('./pages/tools/LearningCalculators').then(m => ({ default: m.FractionCalculator })))
const GradeAverage = lazy(() => import('./pages/tools/LearningCalculators').then(m => ({ default: m.GradeAverage })))
const GamesIndex = lazy(() => import('./pages/games/GamesIndex'))
const GamePage = lazy(() => import('./pages/games/GamePage'))
const MaHayom = lazy(() => import('./pages/MaHayom'))
const Search = lazy(() => import('./pages/Search'))
const IdeasHub = lazy(() => import('./pages/ideas/IdeasHub'))
const BlogIndex = lazy(() => import('./pages/blog/BlogIndex'))
const BlogPost = lazy(() => import('./pages/blog/BlogPost'))
const Experts = lazy(() => import('./pages/blog/Experts'))
const FaqTopic = lazy(() => import('./pages/FaqTopic'))
const TriviaTopic = lazy(() => import('./pages/content/TriviaTopic'))
const TriviaTopicsHub = lazy(() => import('./pages/content/TriviaTopic').then(m => ({ default: m.TriviaTopicsHub })))
const GreetingPage = lazy(() => import('./pages/content/GreetingPage'))
const GreetingsHub = lazy(() => import('./pages/content/GreetingPage').then(m => ({ default: m.GreetingsHub })))
const QuestionsPage = lazy(() => import('./pages/content/QuestionsPage'))
const QuestionsHub = lazy(() => import('./pages/content/QuestionsPage').then(m => ({ default: m.QuestionsHub })))
const AnimalsHub = lazy(() => import('./pages/content/AnimalPages').then(m => ({ default: m.AnimalsHub })))
const AnimalPage = lazy(() => import('./pages/content/AnimalPages').then(m => ({ default: m.AnimalPage })))
const RiddlesHub = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.RiddlesHub })))
const RiddlePage = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.RiddlePage })))
const DailyRiddlesHub = lazy(() => import('./pages/content/DailyRiddles').then(m => ({ default: m.DailyRiddlesHub })))
const Print3D = lazy(() => import('./pages/print3d/Print3D'))
const ShapePuzzles = lazy(() => import('./pages/content/ShapePuzzles'))
const OneWordRiddle = lazy(() => import('./pages/content/OneWordRiddle'))
const JokesHub = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.JokesHub })))
const JokePage = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.JokePage })))
const HuntsHub = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.HuntsHub })))
const HuntPage = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.HuntPage })))
const EnglishHub = lazy(() => import('./pages/english/EnglishPages').then(m => ({ default: m.EnglishHub })))
const EnglishTopic = lazy(() => import('./pages/english/EnglishPages').then(m => ({ default: m.EnglishTopic })))
const LanguagesHub = lazy(() => import('./pages/languages/LanguagePages').then(m => ({ default: m.LanguagesHub })))
const LanguageHome = lazy(() => import('./pages/languages/LanguagePages').then(m => ({ default: m.LanguageHome })))
const LanguageTopic = lazy(() => import('./pages/languages/LanguagePages').then(m => ({ default: m.LanguageTopic })))
const LanguageQuiz = lazy(() => import('./pages/languages/LanguagePages').then(m => ({ default: m.LanguageQuiz })))
const AbcHub = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.AbcHub })))
const AbcLetterPage = lazy(() => import('./pages/content/MoreContent').then(m => ({ default: m.AbcLetterPage })))
const DndDice = lazy(() => import('./pages/tools/dice/DndDice'))
const DicePresetPage = lazy(() => import('./pages/tools/dice/DicePresetPage'))
const RandomNumber = lazy(() => import('./pages/tools/RandomNumber'))
const DiceTemplate = lazy(() => import('./pages/printables/DiceTemplate'))
const DiceGamesIndex = lazy(() => import('./pages/tools/dice/DiceGames').then(m => ({ default: m.DiceGamesIndex })))
const DiceGamePage = lazy(() => import('./pages/tools/dice/DiceGames').then(m => ({ default: m.DiceGamePage })))
const EscapeCollection = lazy(() => import('./pages/tools/EscapeCollection'))
const IdeaArticlePage = lazy(() => import('./pages/ideas/IdeaArticlePage'))
const AgePage = lazy(() => import('./pages/ideas/AgePage'))
const CategoryPage = lazy(() => import('./pages/games/CategoryPage'))
const ThemePage = lazy(() => import('./pages/ideas/ThemePage'))
const ThemesHub = lazy(() => import('./pages/ideas/ThemesHub'))
const HoursCalculator = lazy(() => import('./pages/tools/TimeTextTools').then(m => ({ default: m.HoursCalculator })))
const DateCalculator = lazy(() => import('./pages/tools/TimeTextTools').then(m => ({ default: m.DateCalculator })))
const WorldClock = lazy(() => import('./pages/tools/TimeTextTools').then(m => ({ default: m.WorldClock })))
const WordCount = lazy(() => import('./pages/tools/TimeTextTools').then(m => ({ default: m.WordCount })))
const Calculator = lazy(() => import('./pages/Calculator'))
const Greeting = lazy(() => import('./pages/Greeting'))
const Invitation = lazy(() => import('./pages/Invitation'))
const PrintablesIndex = lazy(() => import('./pages/printables/PrintablesIndex'))
const PrintableCategory = lazy(() => import('./pages/printables/PrintableCategory'))
const ActivityWorksheet = lazy(() => import('./pages/printables/ActivityWorksheet'))
const BirthdayChecklist = lazy(() => import('./pages/printables/BirthdayChecklist'))
const PartyBags = lazy(() => import('./pages/birthday/PartyBags'))
const SpaParty = lazy(() => import('./pages/birthday/SpaParty'))
const EventGuide = lazy(() => import('./pages/events/EventGuide'))
const SecretCodes = lazy(() => import('./pages/tools/SecretCodes'))
const TanakhProjectsHub = lazy(() => import('./pages/printables/TanakhProjects').then(m => ({ default: m.TanakhProjectsHub })))
const TanakhProjectPage = lazy(() => import('./pages/printables/TanakhProjects'))
const RootsProject = lazy(() => import('./pages/printables/RootsProject'))
const BirthdayNewspaper = lazy(() => import('./pages/printables/BirthdayNewspaper'))
const ClassNewspaper = lazy(() => import('./pages/printables/BirthdayNewspaper').then(m => ({ default: m.ClassNewspaper })))
const PhotoProps = lazy(() => import('./pages/printables/PhotoProps'))
const ColoringPages = lazy(() => import('./pages/printables/ColoringPages'))
const MandalaStudio = lazy(() => import('./pages/printables/MandalaStudio'))
const FineMotorStudio = lazy(() => import('./pages/printables/FineMotorStudio'))
const LetterFlashcards = lazy(() => import('./pages/printables/LetterFlashcards'))
const SensoryCommunicationCards = lazy(() => import('./pages/printables/SensoryCommunicationCards'))
const MathWorksheets = lazy(() => import('./pages/printables/MathWorksheets'))
const MathOrderPuzzles = lazy(() => import('./pages/printables/MathOrderPuzzles'))
const ReadingWorksheetPacks = lazy(() => import('./pages/printables/ReadingWorksheetPacks'))
const SingularPluralWorkbook = lazy(() => import('./pages/printables/SingularPluralWorkbook'))
const BookmarkMaker = lazy(() => import('./pages/printables/BookmarkMaker'))
const KindergartenMemoryBook = lazy(() => import('./pages/printables/KindergartenMemoryBook'))
const ClassPhoto = lazy(() => import('./pages/printables/ClassPhoto'))
const ShirtDesigner = lazy(() => import('./pages/tools/ShirtDesigner'))
const FlipClock = lazy(() => import('./pages/tools/FlipClock'))
const AlbumPage = lazy(() => import('./pages/tools/PhotoStudioPages').then(m => ({ default: m.AlbumPage })))
const CollagePage = lazy(() => import('./pages/tools/PhotoStudioPages').then(m => ({ default: m.CollagePage })))
const CalendarPrint = lazy(() => import('./pages/printables/CalendarPrint'))
const PurimMasks = lazy(() => import('./pages/printables/MasksAndCrowns').then(m => ({ default: m.PurimMasks })))
const BirthdayCrown = lazy(() => import('./pages/printables/MasksAndCrowns').then(m => ({ default: m.BirthdayCrown })))
const ClockWorksheets = lazy(() => import('./pages/printables/MathVisualSheets').then(m => ({ default: m.ClockWorksheets })))
const FractionWorksheets = lazy(() => import('./pages/printables/MathVisualSheets').then(m => ({ default: m.FractionWorksheets })))
const WritingPaper = lazy(() => import('./pages/printables/WritingPaper'))
const MemoryGame = lazy(() => import('./pages/printables/PaperGames').then(m => ({ default: m.MemoryGame })))
const KindergartenYearPlan = lazy(() => import('./pages/classroom/KindergartenYearPlan'))
const MathTicTacToe = lazy(() => import('./pages/classroom/MathTicTacToe'))
const WarmUp = lazy(() => import('./pages/classroom/WarmUp'))
const ClassBoard = lazy(() => import('./pages/classroom/ClassBoard'))
const CertPages = lazy(() => import('./pages/certs/CertPages'))
const ReportCardComments = lazy(() => import('./pages/classroom/ReportCardComments'))
const ParentsMeetingKit = lazy(() => import('./pages/classroom/ParentsMeetingKit'))
const SpaceWeek = lazy(() => import('./pages/classroom/SpaceWeek'))
const FirstGradeProblemSolving = lazy(() => import('./pages/classroom/FirstGradeProblemSolving'))
const FirstGradeRegistration = lazy(() => import('./pages/classroom/FirstGradeRegistration'))
const WordPuzzles = lazy(() => import('./pages/printables/WordPuzzles'))
const SoundPosition = lazy(() => import('./pages/printables/SoundPosition'))
const Weather = lazy(() => import('./pages/tools/Weather'))
const GanActivities = lazy(() => import('./pages/classroom/GanTopicHubs').then(m => ({ default: m.GanActivities })))
const GanCrafts = lazy(() => import('./pages/classroom/GanTopicHubs').then(m => ({ default: m.GanCrafts })))
const GanHub = lazy(() => import('./pages/classroom/AudienceHubs').then(m => ({ default: m.GanHub })))
const TeacherByGrade = lazy(() => import('./pages/classroom/AudienceHubs').then(m => ({ default: m.TeacherByGrade })))
const SoundPositionOnline = lazy(() => import('./pages/printables/SoundPositionGame').then(m => ({ default: m.SoundPositionOnline })))
const EmotionCards = lazy(() => import('./pages/printables/EmotionCards'))
const WordCards = lazy(() => import('./pages/printables/WordCards'))
const VowelReadingCards = lazy(() => import('./pages/printables/VowelReadingCards'))
const ReadingByLetters = lazy(() => import('./pages/letters/ReadingByLetters'))
const VowelStories = lazy(() => import('./pages/letters/VowelStories'))
const WinterLettersStory = lazy(() => import('./pages/letters/WinterLettersStory'))
const MappingGrade2 = lazy(() => import('./pages/reading/MappingGrade2'))
const FluencyGrade3 = lazy(() => import('./pages/reading/FluencyGrade3'))
const ReadingTestGrade2 = lazy(() => import('./pages/reading/ReadingTestGrade2'))
const ReadingTestGrade3 = lazy(() => import('./pages/reading/ReadingTestGrade3'))
const ReadingTestGrade4 = lazy(() => import('./pages/reading/ReadingTestGrade4'))
const ReadingTestGrade6 = lazy(() => import('./pages/reading/ReadingTestGrade6'))
const MathStations = lazy(() => import('./math/MathStations'))
const EvenOdd = lazy(() => import('./math/EvenOdd'))
const LanguageTest = lazy(() => import('./pages/reading/LanguageTest'))
const ReadingTestGrade5 = lazy(() => import('./pages/reading/ReadingTestGrade5'))
const RequestPage = lazy(() => import('./pages/RequestPage'))
const PlayPrintHub = lazy(() => import('./pages/experimental/PlayPrintHub'))
const RequestDone = lazy(() => import('./pages/RequestDone'))
const WhatsAppChannel = lazy(() => import('./pages/WhatsAppChannel'))
const WinterGames = lazy(() => import('./pages/WinterGames'))
const BookletsHub = lazy(() => import('./pages/booklets/BookletPages').then(m => ({ default: m.BookletsHub })))
const BagrutHub = lazy(() => import('./pages/booklets/BookletPages').then(m => ({ default: m.BagrutHub })))
const BookletPage = lazy(() => import('./pages/booklets/BookletPages').then(m => ({ default: m.BookletPage })))
const EnglishMemoryCards = lazy(() => import('./pages/printables/PaperGames').then(m => ({ default: m.EnglishMemoryCards })))
const Dominoes = lazy(() => import('./pages/printables/PaperGames').then(m => ({ default: m.Dominoes })))
const FortuneTeller = lazy(() => import('./pages/printables/PaperGames').then(m => ({ default: m.FortuneTeller })))
const GiftBox = lazy(() => import('./pages/printables/PaperGames').then(m => ({ default: m.GiftBox })))
const TicTacToeBoards = lazy(() => import('./pages/printables/TicTacToeBoards'))
const NameColoring = lazy(() => import('./pages/printables/NameColoring'))
const NameColoringName = lazy(() => import('./pages/printables/NameColoring').then(m => ({ default: m.NameColoringName })))
const WinterPrintables = lazy(() => import('./pages/printables/WinterPrintables'))
const WinterProduce = lazy(() => import('./pages/printables/WinterProduce'))
const MusicHub = lazy(() => import('./music/MusicPages').then(m => ({ default: m.MusicHub })))
const Metronome = lazy(() => import('./music/PracticeTools').then(m => ({ default: m.Metronome })))
const Tuner = lazy(() => import('./music/PracticeTools').then(m => ({ default: m.Tuner })))
const NameLabels = lazy(() => import('./pages/printables/NameLabels').then(m => ({ default: m.NameLabels })))
const PianoPage = lazy(() => import('./music/MusicPages').then(m => ({ default: m.PianoPage })))
const SongsIndex = lazy(() => import('./music/MusicPages').then(m => ({ default: m.SongsIndex })))
const SongPage = lazy(() => import('./music/MusicPages').then(m => ({ default: m.SongPage })))
const BabySongsIndex = lazy(() => import('./music/BabySongsPages').then(m => ({ default: m.BabySongsIndex })))
const BabySongPage = lazy(() => import('./music/BabySongsPages').then(m => ({ default: m.BabySongPage })))
const ReadNotes = lazy(() => import('./music/MusicLearn').then(m => ({ default: m.ReadNotes })))
const GuitarChords = lazy(() => import('./music/MusicLearn').then(m => ({ default: m.GuitarChords })))
const GuitarChord = lazy(() => import('./music/MusicLearn').then(m => ({ default: m.GuitarChord })))
const Concepts = lazy(() => import('./music/MusicLearn').then(m => ({ default: m.Concepts })))
const Styles = lazy(() => import('./music/styles/StylesPage'))
const TypingCourse = lazy(() => import('./typing/TypingPages').then(m => ({ default: m.TypingCourse })))
const TypingTest = lazy(() => import('./typing/TypingPages').then(m => ({ default: m.TypingTest })))
const TypingEnglish = lazy(() => import('./typing/TypingPages').then(m => ({ default: m.TypingEnglish })))
const MemoryTest = lazy(() => import('./pages/tests/SkillTests').then(m => ({ default: m.MemoryTest })))
const ReactionTest = lazy(() => import('./pages/tests/SkillTests').then(m => ({ default: m.ReactionTest })))
const CpsTest = lazy(() => import('./pages/tests/SkillTests').then(m => ({ default: m.CpsTest })))
const BoardRules = lazy(() => import('./pages/BoardRules'))
const TypingGame = lazy(() => import('./typing/TypingPages').then(m => ({ default: m.TypingGame })))
const ResumeBuilder = lazy(() => import('./office/resume/ResumeBuilder'))
const ImageStudio = lazy(() => import('./office/image/ImageStudio'))
const ShiftPlanner = lazy(() => import('./office/shifts/ShiftPlanner'))
const DocEditor = lazy(() => import('./office/docs/DocEditor'))
const PdfStudio = lazy(() => import('./office/pdf/PdfStudio'))
const CurrencyConverter = lazy(() => import('./office/money/CurrencyConverter'))
const VatCalculator = lazy(() => import('./office/money/VatCalculator'))
const TipCalculator = lazy(() => import('./office/money/TipCalculator'))
const KeyboardFix = lazy(() => import('./office/keys/KeyboardFix'))
const ShoppingList = lazy(() => import('./pages/tools/ShoppingList'))
const OnlineKeyboard = lazy(() => import('./office/keys/OnlineKeyboard'))
const EmojiKeyboard = lazy(() => import('./office/keys/EmojiKeyboard'))
const ScientificCalculator = lazy(() => import('./office/calc/ScientificCalculator'))
const ExcelCourse = lazy(() => import('./excel/ExcelPages').then(m => ({ default: m.ExcelCourse })))
const ExcelLesson = lazy(() => import('./excel/ExcelPages').then(m => ({ default: m.ExcelLesson })))
const CoursesHub = lazy(() => import('./courses/CoursePages').then(m => ({ default: m.CoursesHub })))
const CourseHome = lazy(() => import('./courses/CoursePages').then(m => ({ default: m.CourseHome })))
const CourseLesson = lazy(() => import('./courses/CoursePages').then(m => ({ default: m.CourseLesson })))
const LearnHub = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.LearnHub })))
const Dictation = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.Dictation })))
const DictionaryHub = lazy(() => import('./pages/dictionary/Dictionary').then(m => ({ default: m.DictionaryHub })))
const DictionaryLetter = lazy(() => import('./pages/dictionary/Dictionary').then(m => ({ default: m.DictionaryLetter })))
const ClockChange = lazy(() => import('./pages/learn/ClockChange'))
const UnseenHub = lazy(() => import('./pages/unseen/Unseen').then(m => ({ default: m.UnseenHub })))
const UnseenRoute = lazy(() => import('./pages/unseen/Unseen').then(m => ({ default: m.UnseenRoute })))
const ReadingIndex = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.ReadingIndex })))
const ReadingPage = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.ReadingPage })))
const ReadingGrade = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.ReadingGrade })))
const TimesTables = lazy(() => import('./learn/LearnDrills').then(m => ({ default: m.TimesTables })))
const TimesTablePath = lazy(() => import('./learn/TimesTablePath.jsx'))
const Flashcards = lazy(() => import('./learn/LearnDrills').then(m => ({ default: m.Flashcards })))
const HanukkahKindergartenStories = lazy(() => import('./pages/holidays/HanukkahKindergartenStories'))
const HanukkahMatchGame = lazy(() => import('./pages/holidays/HanukkahMatchGame'))
const TuBishvatMath = lazy(() => import('./pages/holidays/TuBishvatMath'))
const PurimMath = lazy(() => import('./pages/holidays/PurimMath'))
const PurimMatchGame = lazy(() => import('./pages/holidays/PurimMatchGame'))
const PesachMath = lazy(() => import('./pages/holidays/PesachMath'))
const PesachMatchGame = lazy(() => import('./pages/holidays/PesachMatchGame'))
const PesachAfikoman = lazy(() => import('./pages/holidays/PesachAfikoman'))
const PesachEscapeRoom = lazy(() => import('./pages/holidays/PesachEscapeRoom'))
const PesachLearn = lazy(() => import('./pages/holidays/PesachLearn'))
const PesachCircleTime = lazy(() => import('./pages/holidays/PesachCircleTime'))
const PesachKindergartenStories = lazy(() => import('./pages/holidays/PesachKindergartenStories'))
const PesachGreetings = lazy(() => import('./pages/holidays/PesachGreetings'))
const PurimEscapeRoom = lazy(() => import('./pages/holidays/PurimEscapeRoom'))
const PurimLearn = lazy(() => import('./pages/holidays/PurimLearn'))
const TuBishvatEscapeRoom = lazy(() => import('./pages/holidays/TuBishvatEscapeRoom'))
const TuBishvatMatchGame = lazy(() => import('./pages/holidays/TuBishvatMatchGame'))
const TuBishvatMyTree = lazy(() => import('./pages/holidays/TuBishvatMyTree'))
const TuBishvatLearn = lazy(() => import('./pages/holidays/TuBishvatLearn'))
const TuBishvatCircleTime = lazy(() => import('./pages/holidays/TuBishvatCircleTime'))
const PurimCircleTime = lazy(() => import('./pages/holidays/PurimCircleTime'))
const PurimKindergartenStories = lazy(() => import('./pages/holidays/PurimKindergartenStories'))
const PurimGreetings = lazy(() => import('./pages/holidays/PurimGreetings'))
const TuBishvatKindergartenStories = lazy(() => import('./pages/holidays/TuBishvatKindergartenStories'))
const HanukkahCircleTime = lazy(() => import('./pages/holidays/HanukkahCircleTime'))
const WinterCircleTime = lazy(() => import('./pages/gan/WinterCircleTime'))
const TransitionGames = lazy(() => import('./pages/gan/StopCalmThink').then(m => ({ default: m.TransitionGames })))
const LinesShapes = lazy(() => import('./pages/gan/StopCalmThink').then(m => ({ default: m.LinesShapes })))
const GanDay = lazy(() => import('./pages/gan/StopCalmThink').then(m => ({ default: m.GanDay })))
const WinterSongsToddlers = lazy(() => import('./pages/gan/WinterSongsToddlers'))
const WinterCrafts = lazy(() => import('./pages/gan/WinterCrafts'))
const DageshLetters = lazy(() => import('./pages/letters/DageshLetters'))
const HanukkahHomeCamp = lazy(() => import('./pages/schoolHolidays/HanukkahHomeCamp'))
const AcceptingDifferences = lazy(() => import('./pages/classroom/AcceptingDifferences'))
const ToddlerColors = lazy(() => import('./pages/toddlers/ToddlerColors'))
const AdaptedMathPage = lazy(() => import('./learn/subjects/AdaptedExtras').then(m => ({ default: m.AdaptedMathPage })))
const AdaptedReadingPage = lazy(() => import('./learn/subjects/AdaptedExtras').then(m => ({ default: m.AdaptedReadingPage })))
const FeelingsCorner = lazy(() => import('./pages/classroom/FeelingsCorner'))
const StopCalmThink = lazy(() => import('./pages/gan/StopCalmThink'))
const PajamaParty = lazy(() => import('./pages/birthday/PajamaParty'))
const ReadingLog = lazy(() => import('./pages/printables/ReadingLog'))
const FamilyDay = lazy(() => import('./pages/holidays/FamilyDay'))
const HebrewLanguageDay = lazy(() => import('./pages/holidays/HebrewLanguageDay'))
const NovyGod = lazy(() => import('./pages/holidays/NovyGod'))
const NovyGodGreetings = lazy(() => import('./pages/holidays/NovyGodGreetings'))
const NovyGodRu = lazy(() => import('./pages/holidays/NovyGodRu'))
const NovyGodTopic = lazy(() => import('./pages/holidays/NovyGodTopic'))
const NovyGodSheetPage = lazy(() => import('./pages/holidays/NovyGodTopic').then(m => ({ default: m.NovyGodSheetPage })))
const MathCenters = lazy(() => import('./pages/classroom/MathCenters'))
const HebrewYearlyPlan = lazy(() => import('./pages/classroom/HebrewYearlyPlan'))
const HanukkahDecorations = lazy(() => import('./pages/holidays/HanukkahDecorations'))
const ArabHoliday = lazy(() => import('./pages/holidays/ArabHoliday'))
const ArabHolidays = lazy(() => import('./pages/holidays/ArabHolidays'))
const FirstAidKids = lazy(() => import('./pages/guides/FirstAidKids'))
const KidsYoga = lazy(() => import('./pages/classroom/KidsYoga'))
const HebrewForOlim = lazy(() => import('./pages/learn/HebrewForOlim'))
const DyslexiaKids = lazy(() => import('./pages/guides/DyslexiaKids'))
const AdhdKids = lazy(() => import('./pages/guides/AdhdKids'))
const HealthySnackPlanner = lazy(() => import('./pages/printables/HealthySnackPlanner'))
const Ramadan = lazy(() => import('./pages/holidays/Ramadan'))
const RoutineChart = lazy(() => import('./pages/printables/RoutineChart'))
const PiggyBank = lazy(() => import('./learn/subjects/PiggyBank'))
const LetterToGrandparents = lazy(() => import('./pages/printables/LetterToGrandparents'))
const KindergartenFarewell = lazy(() => import('./pages/classroom/KindergartenFarewell'))
const AdaptedHub = lazy(() => import('./learn/subjects/AdaptedHub'))
const GiftedHub = lazy(() => import('./learn/gifted/GiftedPages').then(m => ({ default: m.GiftedHub })))
const GiftedType = lazy(() => import('./learn/gifted/GiftedPages').then(m => ({ default: m.GiftedType })))
const GiftedGrade = lazy(() => import('./learn/gifted/GiftedPages').then(m => ({ default: m.GiftedGrade })))
const GiftedPractice = lazy(() => import('./learn/gifted/ThinkingPages').then(m => ({ default: m.GiftedPractice })))
const GiftedSimulation = lazy(() => import('./learn/gifted/ThinkingPages').then(m => ({ default: m.GiftedSimulation })))
const BarIlanPage = lazy(() => import('./learn/gifted/BarIlanPage'))
const PsychometricKids = lazy(() => import('./learn/gifted/ThinkingPages').then(m => ({ default: m.PsychometricKids })))
const CardGamesHub = lazy(() => import('./pages/content/SearchGapPages').then(m => ({ default: m.CardGamesHub })))
const CardGamePage = lazy(() => import('./pages/content/SearchGapPages').then(m => ({ default: m.CardGamePage })))
const NameThemePage = lazy(() => import('./pages/content/SearchGapPages').then(m => ({ default: m.NameThemePage })))
const MitzvahInvitation = lazy(() => import('./pages/content/SearchGapPages').then(m => ({ default: m.MitzvahInvitation })))
const WeddingHub = lazy(() => import('./pages/wedding/WeddingPages').then(m => ({ default: m.WeddingHub })))
const WeddingInvitation = lazy(() => import('./pages/wedding/WeddingPages').then(m => ({ default: m.WeddingInvitation })))
const ShevaBrachot = lazy(() => import('./pages/wedding/WeddingGuidePages').then(m => ({ default: m.ShevaBrachot })))
const AnniversaryIdeas = lazy(() => import('./pages/wedding/WeddingGuidePages').then(m => ({ default: m.AnniversaryIdeas })))
const DictationEnglish = lazy(() => import('./learn/LearnPages').then(m => ({ default: m.DictationEnglish })))
const NikudKeyboard = lazy(() => import('./pages/tools/NikudKeyboard'))
const Nakdan = lazy(() => import('./pages/tools/Nakdan'))
const HebrewCalendarPage = lazy(() => import('./pages/tools/HebrewCalendar'))
const OmerCount = lazy(() => import('./pages/tools/OmerCount'))
const LandingGuide = lazy(() => import('./pages/content/LandingGuide'))
const SpeechLanguageMilestones = lazy(() => import('./pages/speech/parents/LanguageMilestones'))
const SpeechSoundAcquisition = lazy(() => import('./pages/speech/parents/SoundAcquisition'))
const SpeechStuttering = lazy(() => import('./pages/speech/parents/Stuttering'))
const KidsBooklet = lazy(() => import('./pages/wedding/KidsBooklet'))
const NinePages = lazy(() => import('./nine/NinePages'))
const ReadingPassport = lazy(() => import('./pages/printables/ReadingPassport'))
const RequestStatus = lazy(() => import('./pages/RequestStatus'))
const ThisWeek = lazy(() => import('./pages/classroom/ThisWeek'))
const BugaWeek = lazy(() => import('./pages/week/BugaWeek'))
const WeekBox = lazy(() => import('./pages/week/WeekBox'))
const TenMinutes = lazy(() => import('./pages/week/TenMinutes'))
const FirstGradePlan = lazy(() => import('./pages/week/FirstGradePlan'))
const StarOfTheWeek = lazy(() => import('./pages/printables/StarOfTheWeek'))
const TeacherTemplatesHub = lazy(() => import('./pages/printables/TeacherTemplates'))
const TeacherTemplatePage = lazy(() => import('./pages/printables/TeacherTemplates').then(m => ({ default: m.TeacherTemplatePage })))
const SpeechHub = lazy(() => import('./pages/speech/SpeechHub'))
const SpeechSoundPage = lazy(() => import('./pages/speech/SoundPage'))
const SpeechCardMaker = lazy(() => import('./pages/speech/CardMaker'))
const SpeechAac = lazy(() => import('./pages/speech/AacBoards'))
const SpeechPracticeSheets = lazy(() => import('./pages/speech/PracticeSheets'))
const QuadraticSolver = lazy(() => import('./pages/tools/QuadraticSolver'))
const MemoryCitrus = lazy(() => import('./pages/games/MemoryThemed').then(m => ({ default: m.MemoryCitrus })))
const MemoryLetters = lazy(() => import('./pages/games/MemoryThemed').then(m => ({ default: m.MemoryLetters })))
const MemoryEnglish = lazy(() => import('./pages/games/MemoryThemed').then(m => ({ default: m.MemoryEnglish })))
const MyTime = lazy(() => import('./pages/arcade/MyTime'))
const MemorySeniors = lazy(() => import('./pages/games/MemoryThemed').then(m => ({ default: m.MemorySeniors })))
const Club = lazy(() => import('./club/Club'))
const AdultsHub = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.AdultsHub })))
const CrosswordList = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.CrosswordList })))
const CrosswordPage = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.CrosswordPage })))
const MandalaMaker = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.MandalaMaker })))
const Grandparents = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.Grandparents })))
const GrandparentsInterview = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.GrandparentsInterview })))
const AdultGuide = lazy(() => import('./adults/AdultPages').then(m => ({ default: m.AdultGuide })))
const TeachTheRobot = lazy(() => import('./learn/ai/AiTools').then(m => ({ default: m.TeachTheRobot })))
const PromptLab = lazy(() => import('./learn/ai/AiTools').then(m => ({ default: m.PromptLab })))
const SpotTheMistake = lazy(() => import('./learn/ai/AiTools').then(m => ({ default: m.SpotTheMistake })))
const WhichSign = lazy(() => import('./learn/zodiac/ZodiacTools').then(m => ({ default: m.WhichSign })))
const SubjectHub = lazy(() => import('./learn/subjects/SubjectPages').then(m => ({ default: m.SubjectHub })))
const SubjectTopic = lazy(() => import('./learn/subjects/SubjectPages').then(m => ({ default: m.SubjectTopic })))
const GeographyMidYear = lazy(() => import('./learn/subjects/GeographyMidYear'))
const SubjectExam = lazy(() => import('./learn/subjects/SubjectPages').then(m => ({ default: m.SubjectExam })))
const ConceptIndex = lazy(() => import('./learn/subjects/SubjectPages').then(m => ({ default: m.ConceptIndex })))
const ConceptPage = lazy(() => import('./learn/subjects/SubjectPages').then(m => ({ default: m.ConceptPage })))
const NewsHub = lazy(() => import('./kidsNews/NewsPages'))
const NewsTopic = lazy(() => import('./kidsNews/NewsPages').then(m => ({ default: m.NewsTopic })))
const NewsStory = lazy(() => import('./kidsNews/NewsStory'))
const TenseSheetsPage = lazy(() => import('./learn/englishGrammar/TenseSheetsPage'))
const GrammarHub = lazy(() => import('./learn/englishGrammar/EnglishGrammarPages').then(m => ({ default: m.GrammarHub })))
const GrammarTopic = lazy(() => import('./learn/englishGrammar/EnglishGrammarPages').then(m => ({ default: m.GrammarTopic })))
const ReadingHub = lazy(() => import('./learn/englishReading/EnglishReadingPages').then(m => ({ default: m.ReadingHub })))
const ReadingStory = lazy(() => import('./learn/englishReading/EnglishReadingPages').then(m => ({ default: m.ReadingStory })))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'))
const PlannerPage = lazy(() => import('./pages/planner/PlannerPage'))
const LearningPath = lazy(() => import('./pages/planner/LearningPath'))
const OneOnOne = lazy(() => import('./pages/tutor/OneOnOne'))
const TutoringHome = lazy(() => import('./pages/tutoring/TutoringHome'))
const TutoringPlan = lazy(() => import('./pages/tutoring/TutoringPlan'))
const TutoringSkill = lazy(() => import('./pages/tutoring/TutoringSkill'))
const EnglishGradesHub = lazy(() => import('./learn/englishGrades/EnglishGradePages').then(m => ({ default: m.EnglishGradesHub })))
const EnglishGradePage = lazy(() => import('./learn/englishGrades/EnglishGradePages').then(m => ({ default: m.EnglishGradePage })))
const IqTest = lazy(() => import('./pages/tools/IqTest'))
const IqQuest = lazy(() => import('./pages/tools/iqquest/IqQuest'))
const MotionRaces = lazy(() => import('./pages/tools/iqquest/MotionRaces'))
const ProPage = lazy(() => import('./pages/pro/ProPage'))
const PersonalityTest = lazy(() => import('./pages/tools/PersonalityTest'))
const RareAnswer = lazy(() => import('./pages/games/RareAnswer'))
const VocabQuizMaker = lazy(() => import('./pages/tools/VocabQuizMaker'))
const VocabGrade = lazy(() => import('./learn/englishVocab/EnglishVocabPages').then(m => ({ default: m.VocabGrade })))
const VocabUnit = lazy(() => import('./learn/englishVocab/EnglishVocabPages').then(m => ({ default: m.VocabUnit })))
const EnglishCategoryPage = lazy(() => import('./learn/englishGrades/EnglishGradePages').then(m => ({ default: m.EnglishCategoryPage })))
const FamilyHub = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.FamilyHub })))
const KidsZone = lazy(() => import('./pages/kids/KidsZone'))
const WhatsNew = lazy(() => import('./pages/WhatsNew'))
const Videos = lazy(() => import('./pages/Videos'))
const DaysUntilHub = lazy(() => import('./pages/calc/DaysUntil'))
const DaysUntilPage = lazy(() => import('./pages/calc/DaysUntil').then(m => ({ default: m.DaysUntilPage })))
const AgeCalculator = lazy(() => import('./pages/calc/AgeCalculator'))
const Gematria = lazy(() => import('./pages/calc/Gematria'))
const TimeTunnelMonth = lazy(() => import('./pages/TimeTunnelMonth'))
const EmbedsHub = lazy(() => import('./pages/embed/Embeds'))
const EmbedWidget = lazy(() => import('./pages/embed/Embeds').then(m => ({ default: m.EmbedWidget })))
const WhatToDo = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.WhatToDo })))
const MorningRoutine = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.MorningRoutine })))
const BedtimeStory = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.BedtimeStory })))
const SchoolHolidaysHub = lazy(() => import('./pages/schoolHolidays/SchoolHolidays').then(m => ({ default: m.SchoolHolidaysHub })))
const SpecialDays = lazy(() => import('./pages/schoolHolidays/SpecialDays'))
const SchoolHolidayPage = lazy(() => import('./pages/schoolHolidays/SchoolHolidays').then(m => ({ default: m.SchoolHolidayPage })))
const TriviaWithAnswers = lazy(() => import('./pages/content/TriviaWithAnswers').then(m => ({ default: m.TriviaWithAnswers })))
const KereshJokes = lazy(() => import('./pages/content/KereshJokes').then(m => ({ default: m.KereshJokes })))
const MultiplicationTable = lazy(() => import('./learn/MultiplicationTable.jsx').then(m => ({ default: m.MultiplicationTable })))
const MultiplicationTable100 = lazy(() => import('./learn/MultiplicationTable.jsx').then(m => ({ default: m.MultiplicationTable100 })))
const MultiplicationTable1000 = lazy(() => import('./learn/MultiplicationTable.jsx').then(m => ({ default: m.MultiplicationTable1000 })))
const MultiplicationDetective = lazy(() => import('./learn/MultiplicationDetective.jsx'))
const MultiplicationQuiz = lazy(() => import('./learn/MultiplicationQuiz.jsx'))
const MultiplicationNumber = lazy(() => import('./learn/MultiplicationTable.jsx').then(m => ({ default: m.MultiplicationNumber })))
const ShabbatRecipes = lazy(() => import('./pages/recipes/Recipes').then(m => ({ default: m.ShabbatRecipes })))
const ShabbatRecipe = lazy(() => import('./pages/recipes/Recipes').then(m => ({ default: m.ShabbatRecipe })))
const PancakesHub = lazy(() => import('./pages/recipes/Recipes').then(m => ({ default: m.PancakesHub })))
const BraidingGuide = lazy(() => import('./pages/recipes/Recipes').then(m => ({ default: m.BraidingGuide })))
const CakesHub = lazy(() => import('./pages/cakes/Cakes').then(m => ({ default: m.CakesHub })))
const CakePage = lazy(() => import('./pages/cakes/Cakes').then(m => ({ default: m.CakePage })))
const FamilyNamesHub = lazy(() => import('./pages/familyNames/FamilyNames').then(m => ({ default: m.FamilyNamesHub })))
const FamilyNameRoute = lazy(() => import('./pages/familyNames/FamilyNames').then(m => ({ default: m.FamilyNameRoute })))
const BabyNamesHub = lazy(() => import('./pages/babyNames/BabyNames').then(m => ({ default: m.BabyNamesHub })))
const BabyNamesList = lazy(() => import('./pages/babyNames/BabyNames').then(m => ({ default: m.BabyNamesList })))
const BabyNamesLetter = lazy(() => import('./pages/babyNames/BabyNames').then(m => ({ default: m.BabyNamesLetter })))
const BabyNamePage = lazy(() => import('./pages/babyNames/BabyNames').then(m => ({ default: m.BabyNamePage })))
const MathHub = lazy(() => import('./math/MathPages').then(m => ({ default: m.MathHub })))
const MathGrade = lazy(() => import('./math/MathPages').then(m => ({ default: m.MathGrade })))
const MathGamesHub = lazy(() => import('./math/MathGames').then(m => ({ default: m.MathGamesHub })))
const MathGamesGrade = lazy(() => import('./math/MathGames').then(m => ({ default: m.MathGamesGrade })))
const MathTopic = lazy(() => import('./math/MathPages').then(m => ({ default: m.MathTopic })))
const FractionsGuide = lazy(() => import('./math/FractionsGuide'))
const SymmetryGuide = lazy(() => import('./math/SymmetryGuide'))
const MixedNumbersGuide = lazy(() => import('./math/MixedNumbersGuide'))
const WordProblemsGuide = lazy(() => import('./math/WordProblemsGuide'))
const EnglishPhonics = lazy(() => import('./learn/englishPhonics/EnglishPhonics'))
const MathTest = lazy(() => import('./math/MathPages').then(m => ({ default: m.MathTest })))
const MathMidYearTest = lazy(() => import('./math/MathPages').then(m => ({ default: m.MathMidYearTest })))
const ShortQuizzes = lazy(() => import('./math/ShortQuizzes'))
const SupplierCategory = lazy(() => import('./pages/suppliers/SupplierCategory'))
const HebrewBirthday = lazy(() => import('./pages/tools/HebrewBirthday'))
const BatMitzvahIdeas = lazy(() => import('./pages/ideas/BatMitzvahIdeas'))
const BarMitzvahHub = lazy(() => import('./pages/barMitzvah/BarMitzvahHub'))
const MitzvahDate = lazy(() => import('./pages/barMitzvah/MitzvahDate'))
const MitzvahChecklist = lazy(() => import('./pages/barMitzvah/MitzvahChecklist'))
const MitzvahSpeech = lazy(() => import('./pages/barMitzvah/MitzvahSpeech'))
const MitzvahQuiz = lazy(() => import('./pages/barMitzvah/MitzvahQuiz'))
const MitzvahSouvenir = lazy(() => import('./pages/barMitzvah/MitzvahSouvenir'))
const KotelGuide = lazy(() => import('./pages/barMitzvah/KotelGuide'))
const BirkonMaker = lazy(() => import('./pages/barMitzvah/BirkonMaker'))
const BritGuide = lazy(() => import('./pages/guides/BritGuide'))
const ToddlersHub = lazy(() => import('./pages/toddlers/Toddlers').then(m => ({ default: m.ToddlersHub })))
const ToddlerPage = lazy(() => import('./pages/toddlers/Toddlers').then(m => ({ default: m.ToddlerPage })))
const BugaGamesPage = lazy(() => import('./pages/toddlers/Toddlers').then(m => ({ default: m.BugaGamesPage })))
const ShabbatGames = lazy(() => import('./pages/games/ShabbatGames'))
const TeacherGiftPage = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.TeacherGiftPage })))
const GananetGiftPage = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.GananetGiftPage })))
const HanukkahStaffGift = lazy(() => import('./pages/gifts/HanukkahStaffGift'))
const SiddurPartyGift = lazy(() => import('./pages/gifts/SiddurPartyGift'))
const HanukkahKidsGift = lazy(() => import('./pages/gifts/HanukkahKidsGift'))
const TuBishvatKidsGift = lazy(() => import('./pages/gifts/TuBishvatKidsGift'))
const TeacherDayGift = lazy(() => import('./pages/gifts/TeacherDayGift'))
const FamilyDayGift = lazy(() => import('./pages/gifts/FamilyDayGift'))
const TeacherDayWorkshop = lazy(() => import('./pages/gifts/TeacherDayWorkshop'))
const KindergartenGraduation = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.KindergartenGraduation })))
const SixthGradeGraduation = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.SixthGradeGraduation })))
const SchoolSuppliesList = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.SchoolSuppliesList })))
const GanBirthdayGuide = lazy(() => import('./pages/school/SchoolSeason').then(m => ({ default: m.GanBirthdayGuide })))
const HanukkahSongs = lazy(() => import('./pages/holidays/HanukkahSongs'))
const BooksHub = lazy(() => import('./pages/books/Books').then(m => ({ default: m.BooksHub })))
const BookPage = lazy(() => import('./pages/books/Books').then(m => ({ default: m.BookPage })))
const StoriesHub = lazy(() => import('./pages/stories/Stories').then(m => ({ default: m.StoriesHub })))
const StoryPage = lazy(() => import('./pages/stories/Stories').then(m => ({ default: m.StoryPage })))
const CarGames = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.CarGames })))
const MoveChallenge = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.MoveChallenge })))
const PocketMoney = lazy(() => import('./family/FamilyTools').then(m => ({ default: m.PocketMoney })))
const DiscoverHub = lazy(() => import('./discover/DiscoverPages').then(m => ({ default: m.DiscoverHub })))
const IsraelMapPage = lazy(() => import('./discover/DiscoverPages').then(m => ({ default: m.IsraelMapPage })))
const CapitalsPage = lazy(() => import('./discover/DiscoverPages').then(m => ({ default: m.CapitalsPage })))
const SolarSystem = lazy(() => import('./discover/DiscoverPages').then(m => ({ default: m.SolarSystem })))
const HumanBody = lazy(() => import('./discover/DiscoverPages').then(m => ({ default: m.HumanBody })))
const TeoriaPage = lazy(() => import('./teoria/TeoriaPage'))
const SignsHub = lazy(() => import('./signs/SignsPages').then(m => ({ default: m.SignsHub })))
const SignsGame = lazy(() => import('./signs/SignsPages').then(m => ({ default: m.SignsGame })))
const SignsTheory = lazy(() => import('./signs/SignsPages').then(m => ({ default: m.SignsTheory })))
const SignPage = lazy(() => import('./signs/SignsPages').then(m => ({ default: m.SignPage })))
const FlagsHub = lazy(() => import('./flags/FlagsPages').then(m => ({ default: m.FlagsHub })))
const FlagsQuiz = lazy(() => import('./flags/FlagsPages').then(m => ({ default: m.FlagsQuiz })))
const FlagsContinent = lazy(() => import('./flags/FlagsPages').then(m => ({ default: m.FlagsContinent })))
const FlagsPrint = lazy(() => import('./flags/FlagsPages').then(m => ({ default: m.FlagsPrint })))
const CountryFlagPage = lazy(() => import('./flags/CountryFlagPage'))
const FoodHub = lazy(() => import('./family/FoodPages').then(m => ({ default: m.FoodHub })))
const SchoolLunch = lazy(() => import('./family/FoodPages').then(m => ({ default: m.SchoolLunch })))
const LunchPlanner = lazy(() => import('./family/FoodPages').then(m => ({ default: m.LunchPlanner })))
const KidsRecipes = lazy(() => import('./family/FoodPages').then(m => ({ default: m.KidsRecipes })))
const KidsRecipe = lazy(() => import('./family/FoodPages').then(m => ({ default: m.KidsRecipe })))
const KitchenScience = lazy(() => import('./family/FoodPages').then(m => ({ default: m.KitchenScience })))
const Experiment = lazy(() => import('./family/FoodPages').then(m => ({ default: m.Experiment })))
const HealthySnacks = lazy(() => import('./family/FoodIdeas').then(m => ({ default: m.HealthySnacks })))
const KidsBreakfast = lazy(() => import('./family/FoodIdeas').then(m => ({ default: m.KidsBreakfast })))
const LunchboxNotes = lazy(() => import('./family/FoodPages').then(m => ({ default: m.LunchboxNotes })))
const AllergySigns = lazy(() => import('./family/AllergySigns'))
const ClassroomSigns = lazy(() => import('./pages/printables/ClassroomSigns'))
const ClassroomDecor = lazy(() => import('./pages/printables/ClassroomDecor'))
const MyBookComic = lazy(() => import('./pages/printables/MyBookComic'))
const CuttingPractice = lazy(() => import('./pages/printables/CuttingPractice'))
const HomeChart = lazy(() => import('./pages/printables/HomeCharts'))
const HomeChartsHub = lazy(() => import('./pages/printables/HomeCharts').then(m => ({ default: m.HomeChartsHub })))
const LettersHub = lazy(() => import('./pages/letters/LettersHub'))
const LetterPage = lazy(() => import('./pages/letters/LetterPage'))
const LetterWeek = lazy(() => import('./pages/letters/LetterWeek'))
const LettersGamePage = lazy(() => import('./pages/letters/LettersGamePage'))
const HebrewLetterSong = lazy(() => import('./pages/letters/LetterSongs').then(m => ({ default: m.HebrewLetterSong })))
const AbcSong = lazy(() => import('./pages/letters/LetterSongs').then(m => ({ default: m.AbcSong })))
const CursiveLetters = lazy(() => import('./pages/letters/CursiveLetters'))
const OpeningSounds = lazy(() => import('./pages/letters/LetterPractice').then(m => ({ default: m.OpeningSounds })))
const NikudKamatzPatach = lazy(() => import('./pages/letters/LetterPractice').then(m => ({ default: m.NikudKamatzPatach })))
const SpeechMinimalPairs = lazy(() => import('./pages/speech/MinimalPairs'))
const SpeechDirections = lazy(() => import('./pages/speech/language/Directions'))
const SpeechSequencing = lazy(() => import('./pages/speech/language/Sequencing'))
const SpeechDescribing = lazy(() => import('./pages/speech/language/Describing'))
const SpeechSocial = lazy(() => import('./pages/speech/language/Social'))
const SpeechLanguageHub = lazy(() => import('./pages/speech/LanguageHub'))
const SpeechLanguageCategories = lazy(() => import('./pages/speech/LanguageCategories'))
const SpeechLanguageWhQuestions = lazy(() => import('./pages/speech/LanguageWhQuestions'))
const SpeechGrammar = lazy(() => import('./pages/speech/language/Grammar'))
const SpeechPrepositions = lazy(() => import('./pages/speech/language/Prepositions'))
const FinalLetters = lazy(() => import('./pages/letters/LetterPractice').then(m => ({ default: m.FinalLetters })))
const LetterStrip = lazy(() => import('./pages/printables/LetterStrip'))
const TimesTableStrips = lazy(() => import('./pages/printables/MathDeskStrips.jsx').then(m => ({ default: m.TimesTableStrips })))
const NumberStripPage = lazy(() => import('./pages/printables/MathDeskStrips.jsx').then(m => ({ default: m.NumberStripPage })))
const WordPairsPage = lazy(() => import('./pages/words/WordPairsPage'))
const BoardGamesHub = lazy(() => import('./pages/boardgames/BoardGamesHub'))
const BoardGamePage = lazy(() => import('./pages/boardgames/BoardGamePage'))
const ShoppingMath = lazy(() => import('./pages/printables/ShoppingMath'))
const SnakesLaddersMath = lazy(() => import('./pages/printables/SnakesLaddersMath.jsx'))
const ChessPage = lazy(() => import('./pages/chess/ChessPage'))
const OrigamiHub = lazy(() => import('./pages/origami/OrigamiPages').then(m => ({ default: m.OrigamiHub })))
const OrigamiModelPage = lazy(() => import('./pages/origami/OrigamiPages').then(m => ({ default: m.OrigamiModelPage })))
const ChessPuzzlesPage = lazy(() => import('./pages/chess/ChessPuzzlesPage'))
const ChessHowToPage = lazy(() => import('./pages/chess/ChessHowToPage'))
const ChessPrintablePage = lazy(() => import('./pages/chess/ChessPrintablePage'))
const OnlineGamesHub = lazy(() => import('./pages/arcade/OnlineGamesHub'))
const BrainGamesPage = lazy(() => import('./pages/arcade/BrainGamesPage'))
const DailyChallenge = lazy(() => import('./pages/arcade/DailyChallenge'))
const MarathonPage = lazy(() => import('./pages/arcade/MarathonPage'))
const OnlineGamePage = lazy(() => import('./pages/arcade/OnlineGamePage'))
const SudokuHub = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuHub })))
const SudokuLevelPage = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuLevelPage })))
const SudokuKids = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuKids })))
const DailyCrosswordPage = lazy(() => import('./dailycw/DailyCrosswordPage'))
const SudokuDaily = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuDaily })))
const SudokuPrint = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuPrint })))
const SudokuSolver = lazy(() => import('./pages/sudoku/SudokuPages').then(m => ({ default: m.SudokuSolver })))
const ToolsIndex = lazy(() => import('./pages/tools/ToolsIndex'))
const Riddles = lazy(() => import('./pages/tools/Riddles'))
const TriviaQuiz = lazy(() => import('./pages/tools/TriviaQuiz'))
const TrickQuestions = lazy(() => import('./pages/games/TrickQuestions'))
const BugaRun = lazy(() => import('./pages/games/BugaRun'))
const BugaTown = lazy(() => import('./pages/tools/BugaTown'))
const EscapeRooms = lazy(() => import('./pages/tools/EscapeRooms'))
const Dice = lazy(() => import('./pages/tools/Dice'))
const RubiksCube = lazy(() => import('./pages/tools/RubiksCube'))
const ShabbatParents = lazy(() => import('./pages/holidays/ShabbatParents'))
const HolidaysHub = lazy(() => import('./pages/holidays/HolidaysHub'))
const HolidayCountdown = lazy(() => import('./pages/holidays/HolidayCountdown'))
const HolidayYearPoster = lazy(() => import('./pages/holidays/HolidayYearPoster'))
const HanukkahHub = lazy(() => import('./pages/holidays/HanukkahHub'))
const HanukkahCandleTimes = lazy(() => import('./pages/holidays/HanukkahCandleTimes'))
const HanukkahGrade = lazy(() => import('./pages/holidays/HanukkahGrade'))
const HanukkahGradeIndex = lazy(() => import('./pages/holidays/HanukkahGradeIndex'))
const HanukkiahCutOut = lazy(() => import('./pages/holidays/HanukkiahCutOut'))
const HanukkahToddlerStory = lazy(() => import('./pages/holidays/HanukkahToddlerStory'))
const HanukkiahTour = lazy(() => import('./pages/holidays/HanukkiahTour'))
const HanukkahHostHome = lazy(() => import('./pages/holidays/HanukkahHostHome'))
const HanukkahCandleLighting = lazy(() => import('./pages/holidays/HanukkahCandleLighting'))
const HanukkahGreetings = lazy(() => import('./pages/holidays/HanukkahGreetings'))
const HanukkahMath = lazy(() => import('./pages/holidays/HanukkahMath'))
const HanukkahEscapeRoom = lazy(() => import('./pages/holidays/HanukkahEscapeRoom'))
const HanukkahLearn = lazy(() => import('./pages/holidays/HanukkahLearn'))
const Sevivon = lazy(() => import('./pages/holidays/Sevivon'))
const HolidayRoute = lazy(() => import('./pages/holidays/HolidayRoute'))
const RoshChodesh = lazy(() => import('./pages/holidays/RoshChodesh'))
const TuBishvatHub = lazy(() => import('./pages/holidays/TuBishvatHub'))
const SevenSpecies = lazy(() => import('./pages/holidays/SevenSpecies'))
const TuBishvatSeder = lazy(() => import('./pages/holidays/TuBishvatSeder'))
const TuBishvatGrade = lazy(() => import('./pages/holidays/TuBishvatGrade'))
const Grade1Worksheets = lazy(() => import('./pages/classroom/Grade1Worksheets'))
const BugaDuel = lazy(() => import('./pages/games/BugaDuel'))
const Horoscope = lazy(() => import('./pages/Horoscope'))
const Brachot = lazy(() => import('./pages/blessings/Brachot'))
const HolidayBlessings = lazy(() => import('./pages/holidays/HolidayBlessings'))
const CoinFlip = lazy(() => import('./pages/tools/CoinFlip'))
const MiniToolPage = lazy(() => import('./pages/tools/mini/Page'))
const CountdownTimer = lazy(() => import('./pages/tools/CountdownTimer'))
const Stopwatch = lazy(() => import('./pages/tools/Stopwatch'))
const QrCodeMaker = lazy(() => import('./pages/tools/QrCodeMaker'))
const PercentCalculator = lazy(() => import('./pages/tools/PercentCalculator'))
const Scoreboard = lazy(() => import('./pages/tools/Scoreboard'))
const TeamGenerator = lazy(() => import('./pages/tools/TeamGenerator'))
const RandomPicker = lazy(() => import('./pages/tools/RandomPicker'))
const TruthOrDare = lazy(() => import('./pages/tools/TruthOrDare'))
const SpinBottle = lazy(() => import('./pages/tools/SpinBottle'))
const DrawingPrompt = lazy(() => import('./pages/tools/DrawingPrompt'))
const Joke = lazy(() => import('./pages/tools/Joke'))
const BingoMaker = lazy(() => import('./pages/tools/BingoMaker'))
const WorksheetMaker = lazy(() => import('./pages/tools/WorksheetMaker'))
const EretzIr = lazy(() => import('./pages/tools/EretzIr'))
const WordSearchMaker = lazy(() => import('./pages/tools/WordSearchMaker'))
const CrosswordMaker = lazy(() => import('./pages/tools/PuzzleStudio'))
const CrosswordSolver = lazy(() => import('./pages/tools/CrosswordSolver'))
const BringList = lazy(() => import('./pages/tools/BringList'))
const SignupSheet = lazy(() => import('./pages/tools/SignupSheet'))
const HasaotPage = lazy(() => import('./pages/tools/HasaotPage'))
const HasaotWeek = lazy(() => import('./pages/tools/HasaotPage').then(m => ({ default: m.HasaotWeek })))
const GoogleReviewQr = lazy(() => import('./pages/tools/GoogleReviewQr'))
const VideoStudioPage = lazy(() => import('./pages/tools/VideoStudioPage'))
const BrainTraining = lazy(() => import('./pages/brain/BrainTraining'))
const MemoryMovie = lazy(() => import('./pages/tools/MemoryMovie'))
const PhotoVideo = lazy(() => import('./pages/tools/PhotoVideo'))
const Rsvp = lazy(() => import('./pages/tools/group/Rsvp'))
const RsvpTypePage = lazy(() => import('./pages/tools/group/Rsvp').then(m => ({ default: m.RsvpTypePage })))
const EnglishRsvp = lazy(() => import('./pages/tools/group/Rsvp').then(m => ({ default: m.EnglishRsvp })))
const EnglishRsvpType = lazy(() => import('./pages/tools/group/Rsvp').then(m => ({ default: m.EnglishRsvpType })))
const VaadHub = lazy(() => import('./pages/tools/group/VaadHub'))
const VaadBudget = lazy(() => import('./pages/tools/group/VaadBudget'))
const VaadFundraising = lazy(() => import('./pages/tools/group/VaadFundraising'))
const VaadTeens = lazy(() => import('./pages/tools/group/VaadTeens'))
const SharedSpaces = lazy(() => import('./pages/tools/group/SharedSpaces'))
const SecretFriend = lazy(() => import('./pages/tools/group/SecretFriend'))
const ThankYouWall = lazy(() => import('./pages/tools/group/ThankYouWall'))
const SharedHanukkiah = lazy(() => import('./pages/tools/group/SharedHanukkiah'))
const TeacherJoin = lazy(() => import('./pages/TeacherJoin'))
const TeacherUnsubscribe = lazy(() => import('./pages/TeacherUnsubscribe'))
const TeacherHome = lazy(() => import('./pages/homework/TeacherHomework').then(m => ({ default: m.TeacherHome })))
const HomeworkBuilderPage = lazy(() => import('./pages/homework/TeacherHomework').then(m => ({ default: m.HomeworkBuilderPage })))
const HomeworkResultsPage = lazy(() => import('./pages/homework/TeacherHomework').then(m => ({ default: m.HomeworkResultsPage })))
const StudentHomework = lazy(() => import('./pages/homework/StudentHomework'))
const QuizHome = lazy(() => import('./pages/quiz/QuizHome'))
const QuizManage = lazy(() => import('./pages/quiz/QuizManage'))
const QuizTake = lazy(() => import('./pages/quiz/QuizTake'))
const LiveQuizHome = lazy(() => import('./pages/live/LiveQuizHome'))
const LiveQuizHost = lazy(() => import('./pages/live/LiveQuizHost'))
const LiveQuizPlay = lazy(() => import('./pages/live/LiveQuizPlay'))
const EmojiStudio = lazy(() => import('./pages/tools/EmojiStudio'))
const BirthdayFamous = lazy(() => import('./pages/tools/BirthdayFamous'))
const ExperimentMaker = lazy(() => import('./pages/tools/ExperimentMaker'))
const ClassOnePrep = lazy(() => import('./pages/ClassOnePrep'))
const ScavengerHuntMaker = lazy(() => import('./pages/tools/ScavengerHuntMaker'))
const QrTreasureHunt = lazy(() => import('./pages/tools/QrTreasureHunt'))
const GiftsIndex = lazy(() => import('./pages/gifts/GiftsIndex'))
const AgeGiftPage = lazy(() => import('./pages/gifts/AgeGiftPage'))
const GuidesIndex = lazy(() => import('./pages/guides/GuidesIndex'))
const GuidePage = lazy(() => import('./pages/guides/GuidePage'))
const FAQ = lazy(() => import('./pages/FAQ'))
const Terms = lazy(() => import('./pages/Terms'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Accessibility = lazy(() => import('./pages/Accessibility'))
const About = lazy(() => import('./pages/About'))
const Advertise = lazy(() => import('./pages/Advertise'))
const Contact = lazy(() => import('./pages/Contact'))
const EditorialPolicy = lazy(() => import('./pages/EditorialPolicy'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ParashaHub = lazy(() => import('./pages/parasha/ParashaPages').then(m => ({ default: m.ParashaHub })))
const ShabbatActivitiesHub = lazy(() => import('./pages/holidays/ShabbatActivities').then(m => ({ default: m.ShabbatActivitiesHub })))
const ShabbatActivityPage = lazy(() => import('./pages/holidays/ShabbatActivities').then(m => ({ default: m.ShabbatActivityPage })))
const ShabbatPackPage = lazy(() => import('./pages/holidays/ShabbatActivities').then(m => ({ default: m.ShabbatPackPage })))
const ShabbatTimesHub = lazy(() => import('./pages/holidays/ShabbatTimes').then(m => ({ default: m.ShabbatTimesHub })))
const ShabbatCityPage = lazy(() => import('./pages/holidays/ShabbatTimes').then(m => ({ default: m.ShabbatCityPage })))
const ParashaPage = lazy(() => import('./pages/parasha/ParashaPages').then(m => ({ default: m.ParashaPage })))
const MazesPage = lazy(() => import('./pages/printables/MazesPage'))
const LogicHub = lazy(() => import('./pages/logicPuzzles/LogicPuzzlePages').then(m => ({ default: m.LogicHub })))
const LogicLevelPage = lazy(() => import('./pages/logicPuzzles/LogicPuzzlePages').then(m => ({ default: m.LogicLevelPage })))
const LogicPrintPage = lazy(() => import('./pages/logicPuzzles/LogicPuzzlePages').then(m => ({ default: m.LogicPrintPage })))
const LogicSolutionsPage = lazy(() => import('./pages/logicPuzzles/LogicPuzzlePages').then(m => ({ default: m.LogicSolutionsPage })))
const ColoringSubject = lazy(() => import('./pages/printables/ColoringSubject'))
const ColoringDrawing = lazy(() => import('./pages/printables/ColoringDrawing'))
const HowToDrawHub = lazy(() => import('./pages/printables/HowToDraw').then(m => ({ default: m.HowToDrawHub })))
const HowToDrawPage = lazy(() => import('./pages/printables/HowToDraw'))
const ColorByNumberHub = lazy(() => import('./pages/printables/ColorByNumber'))
const ColorByNumberPicture = lazy(() => import('./pages/printables/ColorByNumber').then(m => ({ default: m.ColorByNumberPicture })))
const ColorByNumberMandalas = lazy(() => import('./pages/printables/ColorByNumber').then(m => ({ default: m.ColorByNumberMandalas })))
const ColorByAnswerHub = lazy(() => import('./pages/printables/ColorByCode').then(m => ({ default: m.ColorByAnswerHub })))
const ColorByAnswerKind = lazy(() => import('./pages/printables/ColorByCode').then(m => ({ default: m.ColorByAnswerKind })))
const ColorByLetter = lazy(() => import('./pages/printables/ColorByCode').then(m => ({ default: m.ColorByLetter })))
const ColorByLetterEnglish = lazy(() => import('./pages/printables/ColorByCode').then(m => ({ default: m.ColorByLetterEnglish })))
const OwnerActivityReport = lazy(() => import('./pages/OwnerActivityReport'))
const OwnerRecordings = lazy(() => import('./pages/OwnerRecordings'))
const MailPreferences = lazy(() => import('./pages/MailPreferences'))
const OwnerMini = lazy(() => import('./pages/OwnerActivityReport').then(m => ({ default: m.OwnerMini })))
const SuppliersIndex = lazy(() => import('./pages/suppliers/SuppliersIndex'))
const SupplierPage = lazy(() => import('./pages/suppliers/SupplierPage'))
const SupplierAccount = lazy(() => import('./pages/suppliers/SupplierAccount'))
const Board = lazy(() => import('./pages/Board'))
const OwnerBoard = lazy(() => import('./pages/OwnerBoard'))
const AdminSuppliers = lazy(() => import('./pages/suppliers/AdminSuppliers'))
const OwnerLogin = lazy(() => import('./pages/OwnerLogin'))

const EnglishColoring = lazy(() => import('./en/EnglishActivities').then(m => ({ default: m.EnglishColoring })))
const EnglishColoringDrawing = lazy(() => import('./en/coloring/EnglishColoringDrawing'))
const EnglishPrintables = lazy(() => import('./en/EnglishActivities').then(m => ({ default: m.EnglishPrintables })))
const EnglishGames = lazy(() => import('./en/EnglishActivities').then(m => ({ default: m.EnglishGames })))
const EnglishBirthday = lazy(() => import('./en/EnglishActivities').then(m => ({ default: m.EnglishBirthday })))
const EnglishHome = lazy(() => import('./en/EnglishHome'))
const EnglishLiveHome = lazy(() => import('./en/EnglishLiveHome'))
const EnglishLiveHost = lazy(() => import('./en/EnglishLiveHost'))
const EnglishLivePlay = lazy(() => import('./en/EnglishLivePlay'))
const EnglishExtra = lazy(() => import('./en/EnglishExtra'))

function Loading() {
  const { pathname } = useLocation()
  // First page of a visit: the pre-rendered page stays on the screen until its code arrives (it used to flash a loading card).
  const first = window.__PAGE_HTML__
  if (first?.html && first.path === pathname) return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: first.html }} />
  if (pathname === '/en' || pathname.startsWith('/en/')) return <p className="en-loading" role="status">Loading your activity…</p>
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-16" role="status" aria-live="polite">
      <div className="w-full max-w-md rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-8 text-center shadow-[0_8px_0_var(--border)]">
        <div className="text-6xl buga-bounce">🎂</div>
        <div className="mx-auto mt-5 h-3 w-full overflow-hidden rounded-full bg-[var(--muted)]">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-[var(--accent)]" />
        </div>
        <p className="mt-5 font-hand text-2xl font-bold text-[var(--ink)]">כבר מגיע…</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <NavigationHistoryProvider><Layout>
          <PageErrorBoundary>
          <div data-page-root style={{ display: 'contents' }}><Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/travel/kit" element={<TravelKit />} />
              <Route path="/travel/bingo" element={<TravelBingo />} />
              <Route path="/travel/passport" element={<TravelPassport />} />
              <Route path="/travel/journal" element={<TravelJournal />} />
              <Route path="/travel/surprise-bags" element={<TravelSurprises />} />
              <Route path="/travel/talk-games" element={<TravelTalk />} />
              <Route path="/travel/listen" element={<TravelListen />} />
              <Route path="/travel/stories" element={<TravelRadio />} />
              <Route path="/travel/countdown" element={<TravelCountdown />} />
              <Route path="/travel/packing-list" element={<TravelPacking />} />
              <Route path="/travel/waiting-games" element={<TravelWaiting />} />
              <Route path="/travel/guides/toddler-flight" element={<ToddlerFlight />} />
              <Route path="/travel/guides/long-flight" element={<LongFlight />} />
              <Route path="/travel/guides/long-car-ride" element={<LongCarRide />} />
              <Route path="/travel/guides/carry-on-for-kids" element={<CarryOnKids />} />
              <Route path="/travel/guides/flying-with-baby" element={<FlyingBaby />} />
              <Route path="/travel/camping-with-kids" element={<CampingKids />} />
              <Route path="/travel/jerusalem-with-kids" element={<JerusalemKids />} />
              <Route path="/travel/guides/car-sickness" element={<CarSickness />} />
              <Route path="/travel" element={<TravelHub />} />
              <Route path="/travel/offline" element={<TravelOffline />} />
              <Route path="/travel/play" element={<TravelPlay />} />
              <Route path="/en/travel" element={<EnglishTravelHub />} />
              <Route path="/en/travel/kit" element={<EnglishTravelKit />} />
              <Route path="/en/travel/bingo" element={<EnglishTravelBingo />} />
              <Route path="/en/travel/passport" element={<EnglishTravelPassport />} />
              <Route path="/en/travel/journal" element={<EnglishTravelJournal />} />
              <Route path="/en/travel/packing-list" element={<EnglishTravelPacking />} />
              <Route path="/en/travel/stories" element={<EnglishTravelRadio />} />
              <Route path="/en/travel/listen" element={<EnglishTravelListen />} />
              <Route path="/en/travel/talk-games" element={<EnglishTravelTalk />} />
              <Route path="/en/travel/offline" element={<EnglishTravelOffline />} />
              <Route path="/en/travel/play" element={<EnglishTravelPlay />} />
              <Route path="/en/travel/countdown" element={<EnglishTravelCountdown />} />
              <Route path="/en/travel/surprise-bags" element={<EnglishTravelSurprises />} />
              <Route path="/en/travel/waiting-games" element={<EnglishTravelWaiting />} />
              <Route path="/en/travel/guides/toddler-flight" element={<EnglishToddlerFlight />} />
              <Route path="/en/travel/guides/long-car-ride" element={<EnglishLongCarRide />} />
              <Route path="/en/travel/guides/carry-on-for-kids" element={<EnglishCarryOnKids />} />
              <Route path="/en/travel/guides/flying-with-baby" element={<EnglishFlyingBaby />} />
              <Route path="/en/travel/guides/car-sickness" element={<EnglishCarSickness />} />
              <Route path="/en" element={<EnglishHome />} />
              <Route path="/en/coloring-pages" element={<EnglishColoring />} />
              <Route path="/en/coloring-pages/:subject" element={<EnglishColoring />} />
              <Route path="/en/coloring-pages/:subject/:n" element={<EnglishColoringDrawing />} />
              <Route path="/en/printables" element={<EnglishPrintables />} />
              <Route path="/en/games" element={<EnglishGames />} />
              <Route path="/en/games/memory" element={<EnglishGames memory />} />
              <Route path="/en/birthday" element={<EnglishBirthday />} />
              <Route path="/en/hebrew-alphabet" element={<EnglishAlphabet />} />
              <Route path="/en/hebrew-alphabet/:slug" element={<EnglishAlphabet />} />
              <Route path="/en/jewish-holidays" element={<EnglishHolidays />} />
              <Route path="/en/jewish-holidays/:slug" element={<EnglishHolidays />} />
              <Route path="/en/jewish-holidays/hanukkah/:guide" element={<EnglishHanukkah />} />
              <Route path="/en/coloring/:holiday/:n" element={<EnglishHolidayColoring />} />
              <Route path="/en/live" element={<EnglishLiveHome />} />
              <Route path="/en/live/:code/host" element={<EnglishLiveHost />} />
              <Route path="/en/play/:code" element={<EnglishLivePlay />} />
              <Route path="/en/rsvp" element={<EnglishRsvp />} />
              <Route path="/en/rsvp/:type" element={<EnglishRsvpType />} />
              <Route path="/en/r/:code" element={<EnglishRsvp />} />
              <Route path="/en/*" element={<EnglishExtra />} />
              <Route path="/birthday" element={<HubPage type="birthday" />} />
              <Route path="/birthday/party-bags" element={<PartyBags />} />
              <Route path="/birthday/pajama-party" element={<PajamaParty />} />
              <Route path="/birthday/spa-party" element={<SpaParty />} />
              <Route path="/birthday/surprise-party" element={<EventGuide id="surprise" />} />
              <Route path="/birthday/kids-venue" element={<EventGuide id="venue" />} />
              <Route path="/wedding/bachelorette-party" element={<EventGuide id="bachelorette" />} />
              <Route path="/wedding/henna" element={<EventGuide id="henna" />} />
              <Route path="/classroom" element={<HubPage type="classroom" />} />
              <Route path="/gan" element={<GanHub />} />
              <Route path="/gan/activities" element={<GanActivities />} />
              <Route path="/gan/crafts" element={<GanCrafts />} />
              <Route path="/gan/winter-circle-time" element={<WinterCircleTime />} />
              <Route path="/gan/stop-calm-think" element={<StopCalmThink />} />
              <Route path="/gan/transition-games" element={<TransitionGames />} />
              <Route path="/gan/lines-and-shapes" element={<LinesShapes />} />
              <Route path="/gan/teacher-day-activities" element={<GanDay />} />
              <Route path="/gan/winter-songs-toddlers" element={<WinterSongsToddlers />} />
              <Route path="/gan/winter-crafts" element={<WinterCrafts />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/classroom/this-week" element={<ThisWeek />} />
              <Route path="/week" element={<BugaWeek />} />
              <Route path="/box" element={<WeekBox />} />
              <Route path="/classroom/ten-minutes" element={<TenMinutes />} />
              <Route path="/classroom/first-grade/plan" element={<FirstGradePlan />} />
              <Route path="/classroom/by-grade" element={<TeacherByGrade />} />
              <Route path="/classroom/subjects" element={<BugaPedia />} />
              <Route path="/bugapedia" element={<BugaPedia />} />
              <Route path="/classroom/roster" element={<ClassRoster />} />
              <Route path="/tools/class-elections" element={<ClassElections />} />
              <Route path="/road-safety-week" element={<RoadSafetyWeek />} />
              <Route path="/classroom/first-grade" element={<ClassOnePrep />} />
              <Route path="/classroom/first-grade/problem-solving" element={<FirstGradeProblemSolving />} />
              <Route path="/classroom/first-grade/registration" element={<FirstGradeRegistration />} />
              <Route path="/classroom/kindergarten-year-plan" element={<KindergartenYearPlan />} />
              <Route path="/classroom/math-tic-tac-toe" element={<MathTicTacToe />} />
              <Route path="/classroom/warm-up" element={<WarmUp />} />
              <Route path="/classroom/board" element={<ClassBoard />} />
              <Route path="/classroom/report-card" element={<CertPages />} />
              <Route path="/tools/certificates" element={<CertPages />} />
              <Route path="/classroom/report-card-comments" element={<ReportCardComments />} />
              <Route path="/classroom/parents-meeting-kit" element={<ParentsMeetingKit />} />
              <Route path="/classroom/accepting-differences" element={<AcceptingDifferences />} />
              <Route path="/classroom/feelings-corner" element={<FeelingsCorner />} />
              <Route path="/classroom/math-centers" element={<MathCenters />} />
              <Route path="/classroom/preschool-math-games" element={<PreschoolMathGames />} />
              <Route path="/classroom/hebrew-yearly-plan" element={<HebrewYearlyPlan />} />
              <Route path="/classroom/kindergarten-farewell" element={<KindergartenFarewell />} />
              <Route path="/classroom/space-week" element={<SpaceWeek />} />
              <Route path="/teachers" element={<TeacherHome />} />
              <Route path="/teachers/join" element={<TeacherJoin />} />
              <Route path="/teachers/unsubscribe" element={<TeacherUnsubscribe />} />
              <Route path="/teachers/homework/new" element={<HomeworkBuilderPage />} />
              <Route path="/teachers/homework/:code/edit" element={<HomeworkBuilderPage />} />
              <Route path="/teachers/homework/:code" element={<HomeworkResultsPage />} />
              <Route path="/hw/:code" element={<StudentHomework />} />
              <Route path="/classroom/quiz" element={<QuizHome />} />
              <Route path="/classroom/quiz/:code" element={<QuizManage />} />
              <Route path="/q/:code" element={<QuizTake />} />
              <Route path="/live" element={<LiveQuizHome />} />
              <Route path="/live/:code/host" element={<LiveQuizHost />} />
              <Route path="/play/:code" element={<LiveQuizPlay />} />
              <Route path="/create" element={<HubPage type="create" />} />
              <Route path="/games" element={<GamesIndex />} />
              <Route path="/games/all" element={<Navigate to="/games" replace />} />
              <Route path="/games/5-minutes" element={<CategoryPage />} />
              <Route path="/games/10-minutes" element={<CategoryPage />} />
              <Route path="/games/15-minutes" element={<CategoryPage />} />
              <Route path="/games/afterschool" element={<CategoryPage />} />
              <Route path="/games/birthday" element={<CategoryPage />} />
              <Route path="/games/calm" element={<CategoryPage />} />
              <Route path="/games/classroom" element={<CategoryPage />} />
              <Route path="/games/cooperation" element={<CategoryPage />} />
              <Route path="/games/creative" element={<CategoryPage />} />
              <Route path="/games/drawing" element={<CategoryPage />} />
              <Route path="/games/energy" element={<CategoryPage />} />
              <Route path="/games/family" element={<CategoryPage />} />
              <Route path="/games/friends-evening" element={<CategoryPage />} />
              <Route path="/games/icebreaker" element={<CategoryPage />} />
              <Route path="/games/improvisation" element={<CategoryPage />} />
              <Route path="/games/kindergarten" element={<CategoryPage />} />
              <Route path="/games/large-group" element={<CategoryPage />} />
              <Route path="/games/movement" element={<CategoryPage />} />
              <Route path="/games/no-equipment" element={<CategoryPage />} />
              <Route path="/games/no-prep" element={<CategoryPage />} />
              <Route path="/games/quiet" element={<CategoryPage />} />
              <Route path="/games/trivia" element={<CategoryPage />} />
              <Route path="/games/words" element={<CategoryPage />} />
              <Route path="/games/age/:age" element={<GamesIndex />} />
              <Route path="/games/kita-a" element={<CategoryPage />} />
              <Route path="/games/kita-b" element={<CategoryPage />} />
              <Route path="/games/kita-g" element={<CategoryPage />} />
              <Route path="/games/kita-d" element={<CategoryPage />} />
              <Route path="/games/kita-h" element={<CategoryPage />} />
              <Route path="/games/kita-v" element={<CategoryPage />} />
              <Route path="/games/shabbat" element={<ShabbatGames />} />
              <Route path="/games/:slug" element={<GamePage />} />
              <Route path="/search" element={<Search />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/path" element={<LearningPath />} />
              <Route path="/one-on-one" element={<OneOnOne />} />
              <Route path="/one-on-one/desk" element={<OneOnOne />} />
              <Route path="/tutoring" element={<TutoringHome />} />
              <Route path="/tutoring/plan" element={<TutoringPlan />} />
              <Route path="/tutoring/:id" element={<TutoringSkill />} />
              <Route path="/time-tunnel" element={<MaHayom />} />
              <Route path="/time-tunnel/:day" element={<MaHayom />} />
              <Route path="/time-tunnel/month/:month" element={<TimeTunnelMonth />} />
              <Route path="/ma-hayom" element={<MaHayom />} />
              <Route path="/ma-hayom/:day" element={<MaHayom />} />
              <Route path="/ideas" element={<IdeasHub />} />
              <Route path="/ideas/age/:age" element={<AgePage />} />
              <Route path="/ideas/themes/:slug" element={<ThemePage />} />
              <Route path="/ideas/themes" element={<ThemesHub />} />
              <Route path="/ideas/bat-mitzvah-ideas" element={<BatMitzvahIdeas />} />
              <Route path="/bar-mitzvah" element={<BarMitzvahHub />} />
              <Route path="/bat-mitzvah" element={<Navigate to="/bar-mitzvah" replace />} />
              <Route path="/bar-mitzvah/date" element={<MitzvahDate />} />
              <Route path="/bar-mitzvah/checklist" element={<MitzvahChecklist />} />
              <Route path="/bar-mitzvah/speech" element={<MitzvahSpeech />} />
              <Route path="/bar-mitzvah/quiz" element={<MitzvahQuiz />} />
              <Route path="/bar-mitzvah/souvenir" element={<MitzvahSouvenir />} />
              <Route path="/bar-mitzvah/kotel" element={<KotelGuide />} />
              <Route path="/bar-mitzvah/birkon" element={<BirkonMaker />} />
              <Route path="/brit" element={<BritGuide />} />
              <Route path="/ideas/kindergarten-graduation" element={<KindergartenGraduation />} />
              <Route path="/ideas/6th-grade-graduation" element={<SixthGradeGraduation />} />
              <Route path="/ideas/:slug" element={<IdeaArticlePage />} />
              <Route path="/ideas/*" element={<NotFound />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/calculator/birthday-cost" element={<Calculator />} />
              <Route path="/calculator/how-many-drinks" element={<Calculator />} />
              <Route path="/calculator/how-many-pizzas" element={<Calculator />} />
              <Route path="/party-calculator" element={<Calculator />} />
              <Route path="/birthday-cost" element={<Calculator />} />
              <Route path="/how-many-pizzas" element={<Calculator />} />
              <Route path="/how-many-drinks" element={<Calculator />} />
              <Route path="/tools/birthday-calculator" element={<Calculator />} />
              <Route path="/tools/party-calculator" element={<Calculator />} />
              <Route path="/tools/how-many-pizzas" element={<Calculator />} />
              <Route path="/tools/how-many-drinks" element={<Calculator />} />
              <Route path="/greeting" element={<Greeting />} />
              <Route path="/greetings" element={<Greeting />} />
              <Route path="/birthday-greeting" element={<Greeting />} />
              <Route path="/tools/greeting-generator" element={<Greeting />} />
              <Route path="/tools/greetings" element={<Greeting />} />
              <Route path="/invitation" element={<Invitation />} />
              <Route path="/invitation/bat-mitzvah" element={<MitzvahInvitation key="bat" occasion="bat-mitzvah" />} />
              <Route path="/invitation/bar-mitzvah" element={<MitzvahInvitation key="bar" occasion="bar-mitzvah" />} />
              <Route path="/invitation/wedding" element={<WeddingInvitation />} />
              <Route path="/wedding" element={<WeddingHub />} />
              <Route path="/wedding/kids-booklet" element={<KidsBooklet />} />
              <Route path="/wedding/sheva-brachot" element={<ShevaBrachot />} />
              <Route path="/wedding/anniversary-ideas" element={<AnniversaryIdeas />} />
              <Route path="/invitations" element={<Invitation />} />
              <Route path="/birthday-invitation" element={<Invitation />} />
              <Route path="/tools/invitation-generator" element={<Invitation />} />
              <Route path="/tools/invitations" element={<Invitation />} />
              <Route path="/printables" element={<PrintablesIndex />} />
              <Route path="/printables/activity/:type" element={<ActivityWorksheet />} />
              <Route path="/printables/activity/:type/:theme" element={<ActivityWorksheet key="themed" />} />
              <Route path="/printables/birthday-checklist" element={<BirthdayChecklist />} />
              <Route path="/printables/mandalas" element={<MandalaStudio />} />
              <Route path="/printables/bookmarks" element={<BookmarkMaker />} />
              <Route path="/printables/kindergarten-memory-book" element={<KindergartenMemoryBook />} />
              <Route path="/printables/class-photo" element={<ClassPhoto key="class" occasion="class" />} />
              <Route path="/printables/class-photo/hanukkah" element={<ClassPhoto key="hanukkah-gan" occasion="hanukkah-gan" />} />
              <Route path="/printables/class-photo/kindergarten" element={<ClassPhoto key="gan" occasion="gan" />} />
              <Route path="/printables/class-photo/graduation" element={<ClassPhoto key="graduation" occasion="graduation" />} />
              <Route path="/printables/class-photo/ulpana" element={<ClassPhoto key="ulpana" occasion="ulpana" />} />
              <Route path="/printables/class-photo/mechina" element={<ClassPhoto key="mechina" occasion="mechina" />} />
              <Route path="/printables/class-photo/army-course" element={<ClassPhoto key="army" occasion="army" />} />
              <Route path="/printables/fine-motor" element={<FineMotorStudio />} />
              <Route path="/printables/cutting-practice" element={<CuttingPractice />} />
              <Route path="/printables/letter-flashcards" element={<LetterFlashcards />} />
              <Route path="/printables/sensory-communication-cards" element={<SensoryCommunicationCards />} />
              <Route path="/printables/emotion-cards" element={<EmotionCards />} />
              <Route path="/printables/word-cards" element={<WordCards />} />
              <Route path="/printables/vowel-reading-cards" element={<VowelReadingCards />} />
              <Route path="/printables/word-puzzles" element={<WordPuzzles />} />
              <Route path="/printables/sound-position" element={<SoundPosition />} />
              <Route path="/printables/reading-log" element={<ReadingLog />} />
              <Route path="/printables/routine-chart" element={<RoutineChart />} />
              <Route path="/printables/letter-to-grandparents" element={<LetterToGrandparents />} />
              <Route path="/printables/letter-strip" element={<LetterStrip />} />
              <Route path="/printables/multiplication-strips" element={<TimesTableStrips />} />
              <Route path="/printables/number-strip" element={<NumberStripPage />} />
              <Route path="/printables/kindergarten-worksheets" element={<ReadingWorksheetPacks packId="kindergarten" />} />
              <Route path="/printables/hebrew-worksheets-grade-1" element={<ReadingWorksheetPacks packId="grade1" />} />
              <Route path="/printables/opening-ending-sounds" element={<ReadingWorksheetPacks packId="sounds" />} />
              <Route path="/printables/rhymes-syllables" element={<ReadingWorksheetPacks packId="rhymes" />} />
              <Route path="/printables/reading-writing-words" element={<ReadingWorksheetPacks packId="reading" />} />
              <Route path="/printables/hebrew-worksheets-grades-2-3" element={<ReadingWorksheetPacks packId="grades23" />} />
              <Route path="/printables/singular-plural-verbs-workbook" element={<SingularPluralWorkbook />} />
              <Route path="/printables/math-worksheets" element={<MathWorksheets key="hub" preset="hub" />} />
              <Route path="/printables/math-worksheets/up-to-10" element={<MathWorksheets key="10" preset="10" />} />
              <Route path="/printables/math-worksheets/up-to-20" element={<MathWorksheets key="20" preset="20" />} />
              <Route path="/printables/math-worksheets/:slug" element={<MathWorksheets key="slug" />} />
              <Route path="/printables/math-paths" element={<MathWorksheets key="paths" preset="paths" />} />
              <Route path="/printables/money-worksheets" element={<ShoppingMath />} />
              <Route path="/printables/math-order-puzzles" element={<MathOrderPuzzles />} />
              <Route path="/printables/math-order-puzzles/:slug" element={<MathOrderPuzzles />} />
              <Route path="/letters" element={<LettersHub />} />
              <Route path="/letters/game" element={<LettersGamePage key="he" lang="he" />} />
              <Route path="/letters/song" element={<HebrewLetterSong />} />
              <Route path="/letters/cursive" element={<CursiveLetters />} />
              <Route path="/letters/sounds" element={<OpeningSounds />} />
              <Route path="/speech/minimal-pairs" element={<SpeechMinimalPairs />} />
              <Route path="/speech/language/directions" element={<SpeechDirections />} />
              <Route path="/speech/language/sequencing" element={<SpeechSequencing />} />
              <Route path="/speech/language/describing" element={<SpeechDescribing />} />
              <Route path="/speech/language/social" element={<SpeechSocial />} />
              <Route path="/speech/language" element={<SpeechLanguageHub />} />
              <Route path="/speech/language/categories" element={<SpeechLanguageCategories />} />
              <Route path="/speech/language/wh-questions" element={<SpeechLanguageWhQuestions />} />
              <Route path="/speech/language/grammar" element={<SpeechGrammar />} />
              <Route path="/speech/language/prepositions" element={<SpeechPrepositions />} />
              <Route path="/letters/nikud" element={<NikudKamatzPatach />} />
              <Route path="/letters/reading-practice" element={<ReadingByLetters />} />
              <Route path="/letters/first-reading-stories" element={<VowelStories />} />
              <Route path="/letters/winter-story-few-letters" element={<WinterLettersStory />} />
              <Route path="/letters/final" element={<FinalLetters />} />
              <Route path="/letters/dagesh" element={<DageshLetters />} />
              <Route path="/letters/week" element={<LetterWeek />} />
              <Route path="/letters/:slug" element={<LetterPage />} />
              <Route path="/letters/:slug/week" element={<LetterWeek />} />
              <Route path="/animals" element={<AnimalsHub />} />
              <Route path="/animals/:slug" element={<AnimalPage />} />
              <Route path="/riddles/topics" element={<RiddlesHub />} />
              <Route path="/riddles/daily" element={<DailyRiddlesHub />} />
              <Route path="/3d-print" element={<Print3D />} />
              <Route path="/3d-print/:p" element={<Print3D />} />
              <Route path="/riddles/shapes" element={<ShapePuzzles />} />
              <Route path="/riddles/one-word" element={<OneWordRiddle />} />
              <Route path="/riddles/:slug" element={<RiddlePage />} />
              <Route path="/jokes/topics" element={<JokesHub />} />
              <Route path="/jokes/keresh" element={<KereshJokes />} />
              <Route path="/jokes/:slug" element={<JokePage />} />
              <Route path="/treasure-hunt/ready" element={<HuntsHub />} />
              <Route path="/treasure-hunt/:slug" element={<HuntPage />} />
              <Route path="/english" element={<EnglishHub />} />
              <Route path="/english/:topic" element={<EnglishTopic />} />
              <Route path="/languages" element={<LanguagesHub />} />
              <Route path="/languages/:lang" element={<LanguageHome />} />
              <Route path="/languages/:lang/quiz" element={<LanguageQuiz />} />
              <Route path="/languages/:lang/:topic" element={<LanguageTopic />} />
              <Route path="/abc" element={<AbcHub />} />
              <Route path="/abc/:letter" element={<AbcLetterPage />} />
              <Route path="/abc/game" element={<LettersGamePage key="en" lang="en" />} />
              <Route path="/abc/song" element={<AbcSong />} />
              <Route path="/words/opposites" element={<WordPairsPage key="o" setId="opposites" />} />
              <Route path="/words/synonyms" element={<WordPairsPage key="s" setId="synonyms" />} />
              <Route path="/words" element={<Navigate to="/words/opposites" replace />} />
              <Route path="/board-games" element={<BoardGamesHub />} />
              <Route path="/board-games/snakes-and-ladders/multiplication" element={<SnakesLaddersMath />} />
              <Route path="/board-games/:slug" element={<BoardGamePage />} />
              <Route path="/sudoku" element={<SudokuHub />} />
              <Route path="/sudoku/easy" element={<SudokuLevelPage key="easy" level="easy" />} />
              <Route path="/sudoku/medium" element={<SudokuLevelPage key="medium" level="medium" />} />
              <Route path="/sudoku/hard" element={<SudokuLevelPage key="hard" level="hard" />} />
              <Route path="/sudoku/very-hard" element={<SudokuLevelPage key="very-hard" level="very-hard" />} />
              <Route path="/sudoku/kids" element={<SudokuKids />} />
              <Route path="/daily-crossword" element={<DailyCrosswordPage />} />
              <Route path="/sudoku/daily" element={<SudokuDaily />} />
              <Route path="/sudoku/print" element={<SudokuPrint />} />
              <Route path="/sudoku/solver" element={<SudokuSolver />} />
              <Route path="/origami" element={<OrigamiHub />} />
              <Route path="/origami/:slug" element={<OrigamiModelPage />} />
              <Route path="/chess" element={<ChessPage />} />
              <Route path="/chess/puzzles" element={<ChessPuzzlesPage />} />
              <Route path="/chess/how-to-play" element={<ChessHowToPage />} />
              <Route path="/chess/printable-board" element={<ChessPrintablePage />} />
              <Route path="/online-games" element={<OnlineGamesHub />} />
              <Route path="/brain-games" element={<BrainGamesPage />} />
              <Route path="/brain-games/matchsticks" element={<BrainGamesPage topic="matchsticks" />} />
              <Route path="/brain-games/river-crossing" element={<BrainGamesPage topic="river-crossing" />} />
              <Route path="/brain-games/lights-out" element={<BrainGamesPage topic="lights-out" />} />
              <Route path="/brain-games/logic" element={<BrainGamesPage topic="logic" />} />
              <Route path="/brain-games/kids" element={<BrainGamesPage topic="kids" />} />
              <Route path="/online-games/today" element={<DailyChallenge />} />
              <Route path="/online-games/marathon" element={<MarathonPage />} />
              <Route path="/online-games/:slug" element={<OnlineGamePage />} />
              <Route path="/printables/tanakh-projects" element={<TanakhProjectsHub />} />
              <Route path="/printables/tanakh-projects/:slug" element={<TanakhProjectPage />} />
              <Route path="/printables/roots-project" element={<RootsProject />} />
              <Route path="/printables/birthday-newspaper" element={<BirthdayNewspaper />} />
              <Route path="/printables/class-newspaper" element={<ClassNewspaper />} />
              <Route path="/printables/photo-props" element={<PhotoProps />} />
              <Route path="/printables/coloring" element={<ColoringPages />} />
              <Route path="/printables/coloring/:subject" element={<ColoringSubject />} />
              <Route path="/printables/coloring/:subject/:n" element={<ColoringDrawing />} />
              <Route path="/how-to-draw" element={<HowToDrawHub />} />
              <Route path="/printables/grade-1-worksheets" element={<Grade1Worksheets />} />
              <Route path="/duel" element={<BugaDuel />} />
              <Route path="/duel/:code" element={<BugaDuel />} />
              <Route path="/how-to-draw/:slug" element={<HowToDrawPage />} />
              <Route path="/printables/color-by-number" element={<ColorByNumberHub />} />
              <Route path="/printables/color-by-number/mandalas" element={<ColorByNumberMandalas />} />
              <Route path="/printables/color-by-number/:slug" element={<ColorByNumberPicture />} />
              <Route path="/printables/color-by-answer" element={<ColorByAnswerHub />} />
              <Route path="/printables/color-by-answer/:op" element={<ColorByAnswerKind />} />
              <Route path="/printables/color-by-letter" element={<ColorByLetter key="he" />} />
              <Route path="/printables/color-by-letter/english" element={<ColorByLetterEnglish />} />
              <Route path="/printables/dice-template" element={<DiceTemplate />} />
              <Route path="/printables/calendar-2027" element={<CalendarPrint key="2027" preset="calendar-2027" />} />
              <Route path="/printables/calendar-2028" element={<CalendarPrint key="2028" preset="calendar-2028" />} />
              <Route path="/printables/calendar-5787" element={<CalendarPrint key="5787" preset="school-year-5787" />} />
              <Route path="/printables/home-charts" element={<HomeChartsHub />} />
              <Route path="/printables/chore-chart" element={<HomeChart key="chore-chart" preset="chore-chart" />} />
              <Route path="/printables/reading-passport" element={<ReadingPassport />} />
              <Route path="/printables/star-of-the-week" element={<StarOfTheWeek />} />
              <Route path="/printables/teacher-templates" element={<TeacherTemplatesHub />} />
              <Route path="/printables/teacher-templates/:slug" element={<TeacherTemplatePage />} />
              <Route path="/speech" element={<SpeechHub />} />
              <Route path="/speech/card-maker" element={<SpeechCardMaker />} />
              <Route path="/speech/aac" element={<SpeechAac />} />
              <Route path="/speech/tools/practice-sheets" element={<SpeechPracticeSheets />} />
              <Route path="/speech/sounds/r" element={<SpeechSoundPage key="r" id="r" />} />
              <Route path="/speech/sounds/s" element={<SpeechSoundPage key="s" id="s" />} />
              <Route path="/speech/sounds/sh" element={<SpeechSoundPage key="sh" id="sh" />} />
              <Route path="/speech/sounds/ts" element={<SpeechSoundPage key="ts" id="ts" />} />
              <Route path="/speech/sounds/z" element={<SpeechSoundPage key="z" id="z" />} />
              <Route path="/speech/sounds/l" element={<SpeechSoundPage key="l" id="l" />} />
              <Route path="/speech/sounds/ch" element={<SpeechSoundPage key="ch" id="ch" />} />
              <Route path="/speech/sounds/k" element={<SpeechSoundPage key="k" id="k" />} />
              <Route path="/speech/sounds/g" element={<SpeechSoundPage key="g" id="g" />} />
              <Route path="/printables/reward-chart" element={<HomeChart key="reward-chart" preset="reward-chart" />} />
              <Route path="/printables/toothbrushing-chart" element={<HomeChart key="toothbrushing-chart" preset="toothbrushing-chart" />} />
              <Route path="/printables/potty-chart" element={<HomeChart key="potty-chart" preset="potty-chart" />} />
              <Route path="/printables/class-schedule" element={<HomeChart key="class-schedule" preset="class-schedule" />} />
              <Route path="/printables/purim-masks" element={<PurimMasks />} />
              <Route path="/printables/birthday-crown" element={<BirthdayCrown />} />
              <Route path="/printables/clock-worksheets" element={<ClockWorksheets />} />
              <Route path="/printables/fractions-worksheets" element={<FractionWorksheets />} />
              <Route path="/printables/lined-paper" element={<WritingPaper key="lined-paper" kind="lined-paper" />} />
              <Route path="/printables/dashed-lines" element={<WritingPaper key="dashed-lines" kind="dashed-lines" />} />
              <Route path="/printables/grid-paper" element={<WritingPaper key="grid-paper" kind="grid-paper" />} />
              <Route path="/printables/graph-paper" element={<WritingPaper key="graph-paper" kind="graph-paper" />} />
              <Route path="/printables/dot-paper" element={<WritingPaper key="dot-paper" kind="dot-paper" />} />
              <Route path="/printables/english-lines" element={<WritingPaper key="english-lines" kind="english-lines" />} />
              <Route path="/printables/music-paper" element={<WritingPaper key="music-paper" kind="music-paper" />} />
              <Route path="/printables/memory-game" element={<MemoryGame />} />
              <Route path="/printables/memory-english" element={<EnglishMemoryCards />} />
              <Route path="/booklets" element={<BookletsHub />} />
              <Route path="/bagrut" element={<BagrutHub />} />
              <Route path="/request" element={<RequestPage />} />
              <Route path="/start" element={<PlayPrintHub />} />
              <Route path="/request/status" element={<RequestStatus />} />
              <Route path="/request/done" element={<RequestDone />} />
              <Route path="/whatsapp" element={<WhatsAppChannel />} />
              <Route path="/winter" element={<WinterGames />} />
          <Route path="/winter/evening-games" element={<AdultGuide slug="winter-evening" />} />
              <Route path="/booklets/:slug" element={<BookletPage />} />
              <Route path="/printables/dominoes" element={<Dominoes />} />
              <Route path="/printables/tic-tac-toe" element={<TicTacToeBoards />} />
              <Route path="/printables/name-coloring" element={<NameColoring />} />
              <Route path="/printables/name-coloring/:name" element={<NameColoringName />} />
              <Route path="/printables/winter" element={<WinterPrintables />} />
              <Route path="/printables/winter-fruits-vegetables" element={<WinterProduce />} />
              <Route path="/printables/fortune-teller" element={<FortuneTeller />} />
              <Route path="/printables/gift-box" element={<GiftBox />} />
              <Route path="/music" element={<MusicHub />} />
              <Route path="/music/metronome" element={<Metronome />} />
              <Route path="/music/tuner" element={<Tuner />} />
              <Route path="/printables/name-labels" element={<NameLabels />} />
              <Route path="/music/piano" element={<PianoPage />} />
              <Route path="/music/songs" element={<SongsIndex />} />
              <Route path="/music/songs/lullabies" element={<BabySongsIndex group="lullabies" />} />
              <Route path="/music/songs/lullabies/:slug" element={<BabySongPage group="lullabies" />} />
              <Route path="/music/songs/babies" element={<BabySongsIndex group="babies" />} />
              <Route path="/music/songs/babies/:slug" element={<BabySongPage group="babies" />} />
              <Route path="/music/songs/:slug" element={<SongPage />} />
              <Route path="/music/read-notes" element={<ReadNotes />} />
              <Route path="/music/guitar-chords" element={<GuitarChords />} />
              <Route path="/music/guitar-chords/:chord" element={<GuitarChord />} />
              <Route path="/music/concepts" element={<Concepts />} />
              <Route path="/music/styles" element={<Styles />} />
              <Route path="/typing" element={<TypingCourse />} />
              <Route path="/typing/test" element={<TypingTest />} />
              <Route path="/typing/english" element={<TypingEnglish />} />
              <Route path="/board/rules" element={<BoardRules />} />
              <Route path="/typing/game" element={<TypingGame />} />
              <Route path="/tools/number-memory-test" element={<MemoryTest />} />{/* before the quick tools below: replaces their older numbers-only game */}
              <Route path="/tools/memory-test" element={<Navigate to="/tools/number-memory-test" replace />} />
              <Route path="/tools/reaction-test" element={<ReactionTest />} />
              <Route path="/tools/cps-test" element={<CpsTest />} />
              <Route path="/excel" element={<ExcelCourse />} />
              <Route path="/excel/:slug" element={<ExcelLesson />} />
              <Route path="/courses" element={<CoursesHub />} />
              <Route path="/courses/:course" element={<CourseHome />} />
              <Route path="/courses/:course/:lesson" element={<CourseLesson />} />
              <Route path="/learn" element={<LearnHub />} />
              <Route path="/learn/dictation" element={<Dictation />} />
              <Route path="/learn/dictation/english" element={<DictationEnglish />} />
              <Route path="/dictionary" element={<DictionaryHub />} />
              <Route path="/dictionary/english/:letter" element={<DictionaryLetter />} />
              <Route path="/learn/clock-change" element={<ClockChange />} />
              <Route path="/unseen" element={<UnseenHub />} />
              <Route path="/unseen/:lang" element={<UnseenRoute />} />
              <Route path="/unseen/:lang/:x" element={<UnseenRoute />} />
              <Route path="/learn/reading" element={<ReadingIndex />} />
              <Route path="/learn/reading/nine-levels" element={<NinePages />} />
              <Route path="/learn/reading/nine-levels/:slug" element={<NinePages />} />
              <Route path="/learn/reading/grade-2" element={<ReadingGrade key="g2" grade={2} />} />
              <Route path="/learn/reading/grade-3" element={<ReadingGrade key="g3" grade={3} />} />
              <Route path="/learn/reading/mapping-grade-2" element={<MappingGrade2 />} />
              <Route path="/learn/reading/fluency-grade-3" element={<FluencyGrade3 />} />
              <Route path="/learn/reading/grade-4" element={<ReadingGrade key="g4" grade={4} />} />
              <Route path="/learn/reading/grade-5" element={<ReadingGrade key="g5" grade={5} />} />
              <Route path="/learn/reading/language-test-grade-3" element={<LanguageTest key="lt3" g={3} />} />
              <Route path="/learn/reading/language-test-grade-4" element={<LanguageTest key="lt4" g={4} />} />
              <Route path="/learn/reading/test-grade-2" element={<ReadingTestGrade2 />} />
              <Route path="/learn/reading/test-grade-3" element={<ReadingTestGrade3 />} />
              <Route path="/learn/reading/test-grade-4" element={<ReadingTestGrade4 />} />
              <Route path="/learn/reading/test-grade-5" element={<ReadingTestGrade5 />} />
              <Route path="/learn/reading/test-grade-6" element={<ReadingTestGrade6 />} />
              <Route path="/learn/reading/grade-1" element={<ReadingGrade key="g1" grade={1} />} />
              <Route path="/learn/reading/grade-6" element={<ReadingGrade key="g6" grade={6} />} />
              <Route path="/learn/reading/grade-7" element={<ReadingGrade key="g7" grade={7} />} />
              <Route path="/learn/reading/grade-8" element={<ReadingGrade key="g8" grade={8} />} />
              <Route path="/learn/reading/:slug" element={<ReadingPage />} />
              <Route path="/learn/times-tables" element={<TimesTables />} />
              <Route path="/learn/multiplication-game" element={<TimesTablePath />} />
              <Route path="/learn/multiplication-table" element={<MultiplicationTable />} />
              <Route path="/learn/multiplication-table/100" element={<MultiplicationTable100 />} />
              <Route path="/learn/multiplication-table/1000" element={<MultiplicationTable1000 />} />
              <Route path="/learn/multiplication-table/game" element={<MultiplicationDetective />} />
              <Route path="/learn/multiplication-table/quiz" element={<MultiplicationQuiz />} />
              <Route path="/learn/multiplication-table/of/:n" element={<MultiplicationNumber />} />
              <Route path="/learn/flashcards" element={<Flashcards />} />
              <Route path="/learn/adapted-tests/math/:slug" element={<AdaptedMathPage />} />
              <Route path="/learn/adapted-tests/reading/:slug" element={<AdaptedReadingPage />} />
              <Route path="/learn/adapted-tests" element={<AdaptedHub />} />
              <Route path="/learn/gifted-test" element={<GiftedHub />} />
              <Route path="/learn/gifted-test/grade-2" element={<GiftedGrade key="grade-2" slug="grade-2" />} />
              <Route path="/learn/gifted-test/grade-3" element={<GiftedGrade key="grade-3" slug="grade-3" />} />
              <Route path="/learn/gifted-test/grade-6" element={<GiftedGrade key="grade-6" slug="grade-6" />} />
              <Route path="/learn/gifted-test/stage-a" element={<GiftedGrade key="stage-a" slug="stage-a" />} />
              <Route path="/learn/gifted-test/stage-b" element={<GiftedGrade key="stage-b" slug="stage-b" />} />
              <Route path="/learn/gifted-test/practice" element={<GiftedPractice />} />
              <Route path="/learn/gifted-test/simulation" element={<GiftedSimulation />} />
              <Route path="/learn/gifted-test/bar-ilan" element={<BarIlanPage />} />
              <Route path="/learn/psychometric-kids" element={<PsychometricKids />} />
              <Route path="/learn/gifted-test/:type" element={<GiftedType />} />
              <Route path="/learn/tanakh" element={<SubjectHub key="tanakh" subjectKey="tanakh" />} />
              <Route path="/learn/tanakh/concepts" element={<ConceptIndex key="tanakh-c" subjectKey="tanakh" />} />
              <Route path="/learn/tanakh/concepts/:term" element={<ConceptPage key="tanakh-ct" subjectKey="tanakh" />} />
              <Route path="/learn/tanakh/:slug/exam" element={<SubjectExam key="tanakh-e" subjectKey="tanakh" />} />
              <Route path="/learn/tanakh/:slug" element={<SubjectTopic key="tanakh" subjectKey="tanakh" />} />
              <Route path="/learn/lashon" element={<SubjectHub key="lashon" subjectKey="lashon" />} />
              <Route path="/learn/lashon/concepts" element={<ConceptIndex key="lashon-c" subjectKey="lashon" />} />
              <Route path="/learn/lashon/concepts/:term" element={<ConceptPage key="lashon-ct" subjectKey="lashon" />} />
              <Route path="/learn/lashon/:slug/exam" element={<SubjectExam key="lashon-e" subjectKey="lashon" />} />
              <Route path="/learn/lashon/:slug" element={<SubjectTopic key="lashon" subjectKey="lashon" />} />
              <Route path="/learn/civics" element={<SubjectHub key="civics" subjectKey="civics" />} />
              <Route path="/learn/civics/concepts" element={<ConceptIndex key="civics-c" subjectKey="civics" />} />
              <Route path="/learn/civics/concepts/:term" element={<ConceptPage key="civics-ct" subjectKey="civics" />} />
              <Route path="/learn/civics/:slug/exam" element={<SubjectExam key="civics-e" subjectKey="civics" />} />
              <Route path="/learn/civics/:slug" element={<SubjectTopic key="civics" subjectKey="civics" />} />
              <Route path="/learn/science" element={<SubjectHub key="science" subjectKey="science" />} />
              <Route path="/learn/science/concepts" element={<ConceptIndex key="science-c" subjectKey="science" />} />
              <Route path="/learn/science/concepts/:term" element={<ConceptPage key="science-ct" subjectKey="science" />} />
              <Route path="/learn/science/:slug/exam" element={<SubjectExam key="science-e" subjectKey="science" />} />
              <Route path="/learn/science/:slug" element={<SubjectTopic key="science" subjectKey="science" />} />
              <Route path="/learn/history" element={<SubjectHub key="history" subjectKey="history" />} />
              <Route path="/learn/history/concepts" element={<ConceptIndex key="history-c" subjectKey="history" />} />
              <Route path="/learn/history/concepts/:term" element={<ConceptPage key="history-ct" subjectKey="history" />} />
              <Route path="/learn/history/:slug/exam" element={<SubjectExam key="history-e" subjectKey="history" />} />
              <Route path="/learn/history/:slug" element={<SubjectTopic key="history" subjectKey="history" />} />
              <Route path="/60-plus" element={<Club />} />
              <Route path="/60-plus/records" element={<Club page="records" />} />
              <Route path="/60-plus/street-games" element={<Club page="street" />} />
              <Route path="/adults" element={<AdultsHub />} />
              <Route path="/adults/crosswords" element={<CrosswordList />} />
              <Route path="/adults/crosswords/:id" element={<CrosswordPage />} />
              <Route path="/adults/mandalas" element={<MandalaMaker />} />
              <Route path="/adults/my-time" element={<MyTime />} />
              <Route path="/adults/memory" element={<MemorySeniors />} />
              <Route path="/online-games/memory-letters" element={<MemoryLetters />} />
              <Route path="/online-games/memory-citrus" element={<MemoryCitrus />} />
              <Route path="/online-games/memory-english" element={<MemoryEnglish />} />
              <Route path="/online-games/sound-position" element={<SoundPositionOnline />} />
              <Route path="/adults/grandparents" element={<Grandparents />} />
              <Route path="/adults/grandparents/interview" element={<GrandparentsInterview />} />
          <Route path="/adults/seniors-games" element={<AdultGuide slug="seniors-games" />} />
          <Route path="/adults/word-games" element={<AdultGuide slug="word-games" />} />
              <Route path="/learn/ai" element={<SubjectHub key="ai" subjectKey="ai" />} />
              <Route path="/learn/ai/teach-the-robot" element={<TeachTheRobot />} />
              <Route path="/learn/ai/prompt-lab" element={<PromptLab />} />
              <Route path="/learn/ai/spot-the-mistake" element={<SpotTheMistake />} />
              <Route path="/learn/ai/concepts" element={<ConceptIndex key="ai-c" subjectKey="ai" />} />
              <Route path="/learn/ai/concepts/:term" element={<ConceptPage key="ai-ct" subjectKey="ai" />} />
              <Route path="/learn/ai/:slug/exam" element={<SubjectExam key="ai-e" subjectKey="ai" />} />
              <Route path="/learn/ai/:slug" element={<SubjectTopic key="ai" subjectKey="ai" />} />
              <Route path="/learn/photography" element={<SubjectHub key="photography" subjectKey="photography" />} />
              <Route path="/learn/photography/concepts" element={<ConceptIndex key="photography-c" subjectKey="photography" />} />
              <Route path="/learn/photography/concepts/:term" element={<ConceptPage key="photography-ct" subjectKey="photography" />} />
              <Route path="/learn/photography/:slug/exam" element={<SubjectExam key="photography-e" subjectKey="photography" />} />
              <Route path="/learn/photography/:slug" element={<SubjectTopic key="photography" subjectKey="photography" />} />
              <Route path="/learn/zodiac" element={<SubjectHub key="zodiac" subjectKey="zodiac" />} />
              <Route path="/learn/zodiac/which-sign" element={<WhichSign />} />
              <Route path="/learn/zodiac/concepts" element={<ConceptIndex key="zodiac-c" subjectKey="zodiac" />} />
              <Route path="/learn/zodiac/concepts/:term" element={<ConceptPage key="zodiac-ct" subjectKey="zodiac" />} />
              <Route path="/learn/zodiac/:slug/exam" element={<SubjectExam key="zodiac-e" subjectKey="zodiac" />} />
              <Route path="/learn/zodiac/:slug" element={<SubjectTopic key="zodiac" subjectKey="zodiac" />} />
              <Route path="/learn/animals" element={<SubjectHub key="animals" subjectKey="animals" />} />
              <Route path="/learn/animals/concepts" element={<ConceptIndex key="animals-c" subjectKey="animals" />} />
              <Route path="/learn/animals/concepts/:term" element={<ConceptPage key="animals-ct" subjectKey="animals" />} />
              <Route path="/learn/animals/:slug/exam" element={<SubjectExam key="animals-e" subjectKey="animals" />} />
              <Route path="/learn/animals/:slug" element={<SubjectTopic key="animals" subjectKey="animals" />} />
              <Route path="/learn/fruits-vegetables" element={<SubjectHub key="fruits-vegetables" subjectKey="fruits-vegetables" />} />
              <Route path="/learn/fruits-vegetables/concepts" element={<ConceptIndex key="fruits-vegetables-c" subjectKey="fruits-vegetables" />} />
              <Route path="/learn/fruits-vegetables/concepts/:term" element={<ConceptPage key="fruits-vegetables-ct" subjectKey="fruits-vegetables" />} />
              <Route path="/learn/fruits-vegetables/:slug/exam" element={<SubjectExam key="fruits-vegetables-e" subjectKey="fruits-vegetables" />} />
              <Route path="/learn/fruits-vegetables/:slug" element={<SubjectTopic key="fruits-vegetables" subjectKey="fruits-vegetables" />} />
              <Route path="/learn/birds" element={<SubjectHub key="birds" subjectKey="birds" />} />
              <Route path="/learn/birds/concepts" element={<ConceptIndex key="birds-c" subjectKey="birds" />} />
              <Route path="/learn/birds/concepts/:term" element={<ConceptPage key="birds-ct" subjectKey="birds" />} />
              <Route path="/learn/birds/:slug/exam" element={<SubjectExam key="birds-e" subjectKey="birds" />} />
              <Route path="/learn/birds/:slug" element={<SubjectTopic key="birds" subjectKey="birds" />} />
              <Route path="/learn/pets-breeds" element={<SubjectHub key="pets-breeds" subjectKey="pets-breeds" />} />
              <Route path="/learn/pets-breeds/concepts" element={<ConceptIndex key="pets-breeds-c" subjectKey="pets-breeds" />} />
              <Route path="/learn/pets-breeds/concepts/:term" element={<ConceptPage key="pets-breeds-ct" subjectKey="pets-breeds" />} />
              <Route path="/learn/pets-breeds/:slug/exam" element={<SubjectExam key="pets-breeds-e" subjectKey="pets-breeds" />} />
              <Route path="/learn/pets-breeds/:slug" element={<SubjectTopic key="pets-breeds" subjectKey="pets-breeds" />} />
              <Route path="/learn/communities" element={<SubjectHub key="communities" subjectKey="communities" />} />
              <Route path="/learn/communities/concepts" element={<ConceptIndex key="communities-c" subjectKey="communities" />} />
              <Route path="/learn/communities/concepts/:term" element={<ConceptPage key="communities-ct" subjectKey="communities" />} />
              <Route path="/learn/communities/:slug/exam" element={<SubjectExam key="communities-e" subjectKey="communities" />} />
              <Route path="/learn/communities/:slug" element={<SubjectTopic key="communities" subjectKey="communities" />} />
              <Route path="/learn/how-its-made" element={<SubjectHub key="how-its-made" subjectKey="how-its-made" />} />
              <Route path="/learn/how-its-made/concepts" element={<ConceptIndex key="how-its-made-c" subjectKey="how-its-made" />} />
              <Route path="/learn/how-its-made/concepts/:term" element={<ConceptPage key="how-its-made-ct" subjectKey="how-its-made" />} />
              <Route path="/learn/how-its-made/:slug/exam" element={<SubjectExam key="how-its-made-e" subjectKey="how-its-made" />} />
              <Route path="/learn/how-its-made/:slug" element={<SubjectTopic key="how-its-made" subjectKey="how-its-made" />} />
              <Route path="/learn/dinosaurs" element={<SubjectHub key="dinosaurs" subjectKey="dinosaurs" />} />
              <Route path="/learn/dinosaurs/concepts" element={<ConceptIndex key="dinosaurs-c" subjectKey="dinosaurs" />} />
              <Route path="/learn/dinosaurs/concepts/:term" element={<ConceptPage key="dinosaurs-ct" subjectKey="dinosaurs" />} />
              <Route path="/learn/dinosaurs/:slug/exam" element={<SubjectExam key="dinosaurs-e" subjectKey="dinosaurs" />} />
              <Route path="/learn/dinosaurs/:slug" element={<SubjectTopic key="dinosaurs" subjectKey="dinosaurs" />} />
              <Route path="/learn/space" element={<SubjectHub key="space" subjectKey="space" />} />
              <Route path="/learn/space/concepts" element={<ConceptIndex key="space-c" subjectKey="space" />} />
              <Route path="/learn/space/concepts/:term" element={<ConceptPage key="space-ct" subjectKey="space" />} />
              <Route path="/learn/space/:slug/exam" element={<SubjectExam key="space-e" subjectKey="space" />} />
              <Route path="/learn/space/:slug" element={<SubjectTopic key="space" subjectKey="space" />} />
              <Route path="/learn/ancient-worlds" element={<SubjectHub key="ancient-worlds" subjectKey="ancient-worlds" />} />
              <Route path="/learn/ancient-worlds/concepts" element={<ConceptIndex key="ancient-worlds-c" subjectKey="ancient-worlds" />} />
              <Route path="/learn/ancient-worlds/concepts/:term" element={<ConceptPage key="ancient-worlds-ct" subjectKey="ancient-worlds" />} />
              <Route path="/learn/ancient-worlds/:slug/exam" element={<SubjectExam key="ancient-worlds-e" subjectKey="ancient-worlds" />} />
              <Route path="/learn/ancient-worlds/:slug" element={<SubjectTopic key="ancient-worlds" subjectKey="ancient-worlds" />} />
              <Route path="/learn/earth-science" element={<SubjectHub key="earth-science" subjectKey="earth-science" />} />
              <Route path="/learn/earth-science/concepts" element={<ConceptIndex key="earth-science-c" subjectKey="earth-science" />} />
              <Route path="/learn/earth-science/concepts/:term" element={<ConceptPage key="earth-science-ct" subjectKey="earth-science" />} />
              <Route path="/learn/earth-science/:slug/exam" element={<SubjectExam key="earth-science-e" subjectKey="earth-science" />} />
              <Route path="/learn/earth-science/:slug" element={<SubjectTopic key="earth-science" subjectKey="earth-science" />} />
              <Route path="/learn/inventors" element={<SubjectHub key="inventors" subjectKey="inventors" />} />
              <Route path="/learn/inventors/concepts" element={<ConceptIndex key="inventors-c" subjectKey="inventors" />} />
              <Route path="/learn/inventors/concepts/:term" element={<ConceptPage key="inventors-ct" subjectKey="inventors" />} />
              <Route path="/learn/inventors/:slug/exam" element={<SubjectExam key="inventors-e" subjectKey="inventors" />} />
              <Route path="/learn/inventors/:slug" element={<SubjectTopic key="inventors" subjectKey="inventors" />} />
              <Route path="/learn/computers" element={<SubjectHub key="computers" subjectKey="computers" />} />
              <Route path="/learn/computers/concepts" element={<ConceptIndex key="computers-c" subjectKey="computers" />} />
              <Route path="/learn/computers/concepts/:term" element={<ConceptPage key="computers-ct" subjectKey="computers" />} />
              <Route path="/learn/computers/:slug/exam" element={<SubjectExam key="computers-e" subjectKey="computers" />} />
              <Route path="/learn/computers/:slug" element={<SubjectTopic key="computers" subjectKey="computers" />} />
              <Route path="/learn/sports" element={<SubjectHub key="sports" subjectKey="sports" />} />
              <Route path="/learn/sports/concepts" element={<ConceptIndex key="sports-c" subjectKey="sports" />} />
              <Route path="/learn/sports/concepts/:term" element={<ConceptPage key="sports-ct" subjectKey="sports" />} />
              <Route path="/learn/sports/:slug/exam" element={<SubjectExam key="sports-e" subjectKey="sports" />} />
              <Route path="/learn/sports/:slug" element={<SubjectTopic key="sports" subjectKey="sports" />} />
              <Route path="/learn/human-body" element={<SubjectHub key="human-body" subjectKey="human-body" />} />
              <Route path="/learn/human-body/concepts" element={<ConceptIndex key="human-body-c" subjectKey="human-body" />} />
              <Route path="/learn/human-body/concepts/:term" element={<ConceptPage key="human-body-ct" subjectKey="human-body" />} />
              <Route path="/learn/human-body/:slug/exam" element={<SubjectExam key="human-body-e" subjectKey="human-body" />} />
              <Route path="/learn/human-body/:slug" element={<SubjectTopic key="human-body" subjectKey="human-body" />} />
              <Route path="/learn/nutrition" element={<SubjectHub key="nutrition" subjectKey="nutrition" />} />
              <Route path="/learn/nutrition/concepts" element={<ConceptIndex key="nutrition-c" subjectKey="nutrition" />} />
              <Route path="/learn/nutrition/concepts/:term" element={<ConceptPage key="nutrition-ct" subjectKey="nutrition" />} />
              <Route path="/learn/nutrition/:slug/exam" element={<SubjectExam key="nutrition-e" subjectKey="nutrition" />} />
              <Route path="/learn/nutrition/:slug" element={<SubjectTopic key="nutrition" subjectKey="nutrition" />} />
              <Route path="/learn/oceans" element={<SubjectHub key="oceans" subjectKey="oceans" />} />
              <Route path="/learn/oceans/concepts" element={<ConceptIndex key="oceans-c" subjectKey="oceans" />} />
              <Route path="/learn/oceans/concepts/:term" element={<ConceptPage key="oceans-ct" subjectKey="oceans" />} />
              <Route path="/learn/oceans/:slug/exam" element={<SubjectExam key="oceans-e" subjectKey="oceans" />} />
              <Route path="/learn/oceans/:slug" element={<SubjectTopic key="oceans" subjectKey="oceans" />} />
              <Route path="/learn/environment" element={<SubjectHub key="environment" subjectKey="environment" />} />
              <Route path="/learn/environment/concepts" element={<ConceptIndex key="environment-c" subjectKey="environment" />} />
              <Route path="/learn/environment/concepts/:term" element={<ConceptPage key="environment-ct" subjectKey="environment" />} />
              <Route path="/learn/environment/:slug/exam" element={<SubjectExam key="environment-e" subjectKey="environment" />} />
              <Route path="/learn/environment/:slug" element={<SubjectTopic key="environment" subjectKey="environment" />} />
              <Route path="/learn/countries" element={<SubjectHub key="countries" subjectKey="countries" />} />
              <Route path="/learn/countries/concepts" element={<ConceptIndex key="countries-c" subjectKey="countries" />} />
              <Route path="/learn/countries/concepts/:term" element={<ConceptPage key="countries-ct" subjectKey="countries" />} />
              <Route path="/learn/countries/:slug/exam" element={<SubjectExam key="countries-e" subjectKey="countries" />} />
              <Route path="/learn/countries/:slug" element={<SubjectTopic key="countries" subjectKey="countries" />} />
              <Route path="/learn/insects" element={<SubjectHub key="insects" subjectKey="insects" />} />
              <Route path="/learn/insects/concepts" element={<ConceptIndex key="insects-c" subjectKey="insects" />} />
              <Route path="/learn/insects/concepts/:term" element={<ConceptPage key="insects-ct" subjectKey="insects" />} />
              <Route path="/learn/insects/:slug/exam" element={<SubjectExam key="insects-e" subjectKey="insects" />} />
              <Route path="/learn/insects/:slug" element={<SubjectTopic key="insects" subjectKey="insects" />} />
              <Route path="/learn/professions" element={<SubjectHub key="professions" subjectKey="professions" />} />
              <Route path="/learn/professions/concepts" element={<ConceptIndex key="professions-c" subjectKey="professions" />} />
              <Route path="/learn/professions/concepts/:term" element={<ConceptPage key="professions-ct" subjectKey="professions" />} />
              <Route path="/learn/professions/:slug/exam" element={<SubjectExam key="professions-e" subjectKey="professions" />} />
              <Route path="/learn/professions/:slug" element={<SubjectTopic key="professions" subjectKey="professions" />} />
              <Route path="/learn/transportation" element={<SubjectHub key="transportation" subjectKey="transportation" />} />
              <Route path="/learn/transportation/concepts" element={<ConceptIndex key="transportation-c" subjectKey="transportation" />} />
              <Route path="/learn/transportation/concepts/:term" element={<ConceptPage key="transportation-ct" subjectKey="transportation" />} />
              <Route path="/learn/transportation/:slug/exam" element={<SubjectExam key="transportation-e" subjectKey="transportation" />} />
              <Route path="/learn/transportation/:slug" element={<SubjectTopic key="transportation" subjectKey="transportation" />} />
              <Route path="/learn/chemistry" element={<SubjectHub key="chemistry" subjectKey="chemistry" />} />
              <Route path="/learn/chemistry/concepts" element={<ConceptIndex key="chemistry-c" subjectKey="chemistry" />} />
              <Route path="/learn/chemistry/concepts/:term" element={<ConceptPage key="chemistry-ct" subjectKey="chemistry" />} />
              <Route path="/learn/chemistry/:slug/exam" element={<SubjectExam key="chemistry-e" subjectKey="chemistry" />} />
              <Route path="/learn/chemistry/:slug" element={<SubjectTopic key="chemistry" subjectKey="chemistry" />} />
              <Route path="/learn/physics" element={<SubjectHub key="physics" subjectKey="physics" />} />
              <Route path="/learn/physics/concepts" element={<ConceptIndex key="physics-c" subjectKey="physics" />} />
              <Route path="/learn/physics/concepts/:term" element={<ConceptPage key="physics-ct" subjectKey="physics" />} />
              <Route path="/learn/physics/:slug/exam" element={<SubjectExam key="physics-e" subjectKey="physics" />} />
              <Route path="/learn/physics/:slug" element={<SubjectTopic key="physics" subjectKey="physics" />} />
              <Route path="/learn/literature" element={<SubjectHub key="literature" subjectKey="literature" />} />
              <Route path="/learn/literature/concepts" element={<ConceptIndex key="literature-c" subjectKey="literature" />} />
              <Route path="/learn/literature/concepts/:term" element={<ConceptPage key="literature-ct" subjectKey="literature" />} />
              <Route path="/learn/literature/:slug/exam" element={<SubjectExam key="literature-e" subjectKey="literature" />} />
              <Route path="/learn/literature/:slug" element={<SubjectTopic key="literature" subjectKey="literature" />} />
              <Route path="/learn/life-skills" element={<SubjectHub key="life-skills" subjectKey="life-skills" />} />
              <Route path="/learn/life-skills/concepts" element={<ConceptIndex key="life-skills-c" subjectKey="life-skills" />} />
              <Route path="/learn/life-skills/concepts/:term" element={<ConceptPage key="life-skills-ct" subjectKey="life-skills" />} />
              <Route path="/learn/life-skills/:slug/exam" element={<SubjectExam key="life-skills-e" subjectKey="life-skills" />} />
              <Route path="/learn/life-skills/:slug" element={<SubjectTopic key="life-skills" subjectKey="life-skills" />} />
              <Route path="/learn/weather" element={<SubjectHub key="weather" subjectKey="weather" />} />
              <Route path="/learn/weather/concepts" element={<ConceptIndex key="weather-c" subjectKey="weather" />} />
              <Route path="/learn/weather/concepts/:term" element={<ConceptPage key="weather-ct" subjectKey="weather" />} />
              <Route path="/learn/weather/:slug/exam" element={<SubjectExam key="weather-e" subjectKey="weather" />} />
              <Route path="/learn/weather/:slug" element={<SubjectTopic key="weather" subjectKey="weather" />} />
              <Route path="/learn/arabic" element={<SubjectHub key="arabic" subjectKey="arabic" />} />
              <Route path="/learn/arabic/concepts" element={<ConceptIndex key="arabic-c" subjectKey="arabic" />} />
              <Route path="/learn/arabic/concepts/:term" element={<ConceptPage key="arabic-ct" subjectKey="arabic" />} />
              <Route path="/learn/arabic/:slug/exam" element={<SubjectExam key="arabic-e" subjectKey="arabic" />} />
              <Route path="/learn/arabic/:slug" element={<SubjectTopic key="arabic" subjectKey="arabic" />} />
              <Route path="/learn/judaism" element={<SubjectHub key="judaism" subjectKey="judaism" />} />
              <Route path="/learn/judaism/concepts" element={<ConceptIndex key="judaism-c" subjectKey="judaism" />} />
              <Route path="/learn/judaism/concepts/:term" element={<ConceptPage key="judaism-ct" subjectKey="judaism" />} />
              <Route path="/learn/judaism/:slug/exam" element={<SubjectExam key="judaism-e" subjectKey="judaism" />} />
              <Route path="/learn/judaism/:slug" element={<SubjectTopic key="judaism" subjectKey="judaism" />} />
              <Route path="/learn/study-skills" element={<SubjectHub key="study-skills" subjectKey="study-skills" />} />
              <Route path="/learn/study-skills/concepts" element={<ConceptIndex key="study-skills-c" subjectKey="study-skills" />} />
              <Route path="/learn/study-skills/concepts/:term" element={<ConceptPage key="study-skills-ct" subjectKey="study-skills" />} />
              <Route path="/learn/study-skills/:slug/exam" element={<SubjectExam key="study-skills-e" subjectKey="study-skills" />} />
              <Route path="/learn/study-skills/:slug" element={<SubjectTopic key="study-skills" subjectKey="study-skills" />} />
              <Route path="/learn/geometry" element={<SubjectHub key="geometry" subjectKey="geometry" />} />
              <Route path="/learn/geometry/concepts" element={<ConceptIndex key="geometry-c" subjectKey="geometry" />} />
              <Route path="/learn/geometry/concepts/:term" element={<ConceptPage key="geometry-ct" subjectKey="geometry" />} />
              <Route path="/learn/geometry/:slug/exam" element={<SubjectExam key="geometry-e" subjectKey="geometry" />} />
              <Route path="/learn/geometry/:slug" element={<SubjectTopic key="geometry" subjectKey="geometry" />} />
              <Route path="/learn/money" element={<SubjectHub key="money" subjectKey="money" />} />
              <Route path="/learn/money/concepts" element={<ConceptIndex key="money-c" subjectKey="money" />} />
              <Route path="/learn/money/concepts/:term" element={<ConceptPage key="money-ct" subjectKey="money" />} />
              <Route path="/learn/money/:slug/exam" element={<SubjectExam key="money-e" subjectKey="money" />} />
              <Route path="/learn/money/piggy-bank" element={<PiggyBank />} />
              <Route path="/learn/money/:slug" element={<SubjectTopic key="money" subjectKey="money" />} />
              <Route path="/learn/coding" element={<SubjectHub key="coding" subjectKey="coding" />} />
              <Route path="/learn/coding/concepts" element={<ConceptIndex key="coding-c" subjectKey="coding" />} />
              <Route path="/learn/coding/concepts/:term" element={<ConceptPage key="coding-ct" subjectKey="coding" />} />
              <Route path="/learn/coding/:slug/exam" element={<SubjectExam key="coding-e" subjectKey="coding" />} />
              <Route path="/learn/coding/:slug" element={<SubjectTopic key="coding" subjectKey="coding" />} />
              <Route path="/learn/world-wonders" element={<SubjectHub key="world-wonders" subjectKey="world-wonders" />} />
              <Route path="/learn/world-wonders/concepts" element={<ConceptIndex key="world-wonders-c" subjectKey="world-wonders" />} />
              <Route path="/learn/world-wonders/concepts/:term" element={<ConceptPage key="world-wonders-ct" subjectKey="world-wonders" />} />
              <Route path="/learn/world-wonders/:slug/exam" element={<SubjectExam key="world-wonders-e" subjectKey="world-wonders" />} />
              <Route path="/learn/world-wonders/:slug" element={<SubjectTopic key="world-wonders" subjectKey="world-wonders" />} />
              <Route path="/learn/arts" element={<SubjectHub key="arts" subjectKey="arts" />} />
              <Route path="/learn/arts/concepts" element={<ConceptIndex key="arts-c" subjectKey="arts" />} />
              <Route path="/learn/arts/concepts/:term" element={<ConceptPage key="arts-ct" subjectKey="arts" />} />
              <Route path="/learn/arts/:slug/exam" element={<SubjectExam key="arts-e" subjectKey="arts" />} />
              <Route path="/learn/arts/:slug" element={<SubjectTopic key="arts" subjectKey="arts" />} />
              <Route path="/learn/video" element={<SubjectHub key="video" subjectKey="video" />} />
              <Route path="/learn/video/concepts" element={<ConceptIndex key="video-c" subjectKey="video" />} />
              <Route path="/learn/video/concepts/:term" element={<ConceptPage key="video-ct" subjectKey="video" />} />
              <Route path="/learn/video/:slug/exam" element={<SubjectExam key="video-e" subjectKey="video" />} />
              <Route path="/learn/video/:slug" element={<SubjectTopic key="video" subjectKey="video" />} />
              <Route path="/learn/dj-music" element={<SubjectHub key="dj-music" subjectKey="dj-music" />} />
              <Route path="/learn/dj-music/concepts" element={<ConceptIndex key="dj-music-c" subjectKey="dj-music" />} />
              <Route path="/learn/dj-music/concepts/:term" element={<ConceptPage key="dj-music-ct" subjectKey="dj-music" />} />
              <Route path="/learn/dj-music/:slug/exam" element={<SubjectExam key="dj-music-e" subjectKey="dj-music" />} />
              <Route path="/learn/dj-music/:slug" element={<SubjectTopic key="dj-music" subjectKey="dj-music" />} />
              <Route path="/learn/peoples" element={<SubjectHub key="peoples" subjectKey="peoples" />} />
              <Route path="/learn/peoples/concepts" element={<ConceptIndex key="peoples-c" subjectKey="peoples" />} />
              <Route path="/learn/peoples/concepts/:term" element={<ConceptPage key="peoples-ct" subjectKey="peoples" />} />
              <Route path="/learn/peoples/:slug/exam" element={<SubjectExam key="peoples-e" subjectKey="peoples" />} />
              <Route path="/learn/peoples/:slug" element={<SubjectTopic key="peoples" subjectKey="peoples" />} />
              <Route path="/learn/botany" element={<SubjectHub key="botany" subjectKey="botany" />} />
              <Route path="/learn/botany/concepts" element={<ConceptIndex key="botany-c" subjectKey="botany" />} />
              <Route path="/learn/botany/concepts/:term" element={<ConceptPage key="botany-ct" subjectKey="botany" />} />
              <Route path="/learn/botany/:slug/exam" element={<SubjectExam key="botany-e" subjectKey="botany" />} />
              <Route path="/learn/botany/:slug" element={<SubjectTopic key="botany" subjectKey="botany" />} />
              <Route path="/learn/what-is" element={<SubjectHub key="what-is" subjectKey="what-is" />} />
              <Route path="/learn/what-is/concepts" element={<ConceptIndex key="what-is-c" subjectKey="what-is" />} />
              <Route path="/learn/what-is/concepts/:term" element={<ConceptPage key="what-is-ct" subjectKey="what-is" />} />
              <Route path="/learn/what-is/:slug/exam" element={<SubjectExam key="what-is-e" subjectKey="what-is" />} />
              <Route path="/learn/what-is/:slug" element={<SubjectTopic key="what-is" subjectKey="what-is" />} />
              <Route path="/learn/geography" element={<SubjectHub key="geography" subjectKey="geography" />} />
              <Route path="/learn/geography/concepts" element={<ConceptIndex key="geography-c" subjectKey="geography" />} />
              <Route path="/learn/geography/concepts/:term" element={<ConceptPage key="geography-ct" subjectKey="geography" />} />
              <Route path="/learn/geography/grade-5/mid-year" element={<GeographyMidYear />} />
              <Route path="/learn/geography/:slug/exam" element={<SubjectExam key="geography-e" subjectKey="geography" />} />
              <Route path="/learn/geography/:slug" element={<SubjectTopic key="geography" subjectKey="geography" />} />
              <Route path="/learn/english-grammar" element={<GrammarHub />} />
              <Route path="/news" element={<NewsHub />} />
              <Route path="/news/topic/:topic" element={<NewsTopic />} />
              <Route path="/news/:slug" element={<NewsStory />} />
              <Route path="/learn/english-grammar/worksheets" element={<TenseSheetsPage />} />
              <Route path="/learn/english-grammar/:slug" element={<GrammarTopic />} />
              <Route path="/learn/english-phonics" element={<EnglishPhonics />} />
              <Route path="/learn/english-reading" element={<ReadingHub />} />
              <Route path="/learn/english-reading/:slug" element={<ReadingStory />} />
              <Route path="/learn/english" element={<EnglishGradesHub />} />
              <Route path="/learn/english/:grade" element={<EnglishGradePage />} />
              <Route path="/learn/english/:grade/vocabulary" element={<VocabGrade />} />
              <Route path="/learn/english/:grade/vocabulary/:unit" element={<VocabUnit />} />
              <Route path="/learn/english/:grade/:cat" element={<EnglishCategoryPage />} />
              <Route path="/family" element={<FamilyHub />} />
              <Route path="/kids" element={<KidsZone />} />
              <Route path="/new" element={<WhatsNew />} />
              <Route path="/board" element={<Board />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/days-until" element={<DaysUntilHub />} />
              <Route path="/days-until/:slug" element={<DaysUntilPage />} />
              <Route path="/tools/bmi" element={<BmiCalculator />} />
              <Route path="/tools/fraction-calculator" element={<FractionCalculator />} />
              <Route path="/tools/grade-average" element={<GradeAverage />} />
              <Route path="/tools/age-calculator" element={<AgeCalculator />} />
              <Route path="/tools/gematria" element={<Gematria />} />
              <Route path="/embed" element={<EmbedsHub />} />
              <Route path="/embed/:tool" element={<EmbedWidget />} />
              <Route path="/embed/:tool/:slug" element={<EmbedWidget />} />
              <Route path="/family/what-to-do" element={<WhatToDo />} />
              <Route path="/family/morning-routine" element={<MorningRoutine />} />
              <Route path="/family/bedtime-story" element={<BedtimeStory />} />
              <Route path="/math" element={<MathHub />} />
              <Route path="/math/learning-stations" element={<MathStations />} />
              <Route path="/math/even-odd" element={<EvenOdd />} />
              <Route path="/math/games" element={<MathGamesHub />} />
              <Route path="/math/games/:gradeSlug" element={<MathGamesGrade />} />
              <Route path="/math/fractions" element={<FractionsGuide />} />
              <Route path="/math/symmetry" element={<SymmetryGuide />} />
              <Route path="/math/mixed-numbers" element={<MixedNumbersGuide />} />
              <Route path="/math/word-problems" element={<WordProblemsGuide />} />
              <Route path="/math/word-problems/:gradeSlug" element={<WordProblemsGuide />} />
              <Route path="/math/tests/:gradeSlug" element={<MathTest />} />
              <Route path="/math/tests/:gradeSlug/mid-year" element={<MathMidYearTest />} />
              <Route path="/math/tests/grade-2/short-quizzes" element={<ShortQuizzes />} />
              <Route path="/math/:gradeSlug" element={<MathGrade />} />
              <Route path="/math/:gradeSlug/:topicSlug" element={<MathTopic />} />
              <Route path="/recipes/shabbat" element={<ShabbatRecipes />} />
              <Route path="/recipes/shabbat/braiding" element={<BraidingGuide />} />
              <Route path="/recipes/shabbat/:slug" element={<ShabbatRecipe />} />
              <Route path="/food/pancakes" element={<PancakesHub />} />
              <Route path="/cakes" element={<CakesHub />} />
              <Route path="/cakes/:slug" element={<CakePage />} />
              <Route path="/family-names" element={<FamilyNamesHub />} />
              <Route path="/family-names/:slug" element={<FamilyNameRoute />} />
              <Route path="/baby-names" element={<BabyNamesHub />} />
              <Route path="/baby-names/girls" element={<BabyNamesList key="f" gender="f" />} />
              <Route path="/baby-names/boys" element={<BabyNamesList key="m" gender="m" />} />
              <Route path="/baby-names/unisex" element={<BabyNamesList key="u" gender="u" />} />
              <Route path="/baby-names/girls/letter/:letter" element={<BabyNamesLetter key="f" gender="f" />} />
              <Route path="/baby-names/boys/letter/:letter" element={<BabyNamesLetter key="m" gender="m" />} />
              <Route path="/baby-names/meaning/:theme" element={<NameThemePage />} />
              <Route path="/baby-names/name/:slug" element={<BabyNamePage />} />
              <Route path="/school-holidays" element={<SchoolHolidaysHub />} />
              <Route path="/school-holidays/hanukkah/home-camp" element={<HanukkahHomeCamp />} />
              <Route path="/school-holidays/special-days" element={<SpecialDays />} />
              <Route path="/school-holidays/:slug" element={<SchoolHolidayPage />} />
              <Route path="/tools/hebrew-birthday" element={<HebrewBirthday />} />
              <Route path="/toddlers" element={<ToddlersHub />} />
              <Route path="/toddlers/buga-games" element={<BugaGamesPage />} />
              <Route path="/toddlers/colors" element={<ToddlerColors />} />
              <Route path="/toddlers/:slug" element={<ToddlerPage />} />
              <Route path="/books" element={<BooksHub />} />
              <Route path="/books/:slug" element={<BookPage />} />
              <Route path="/stories" element={<StoriesHub />} />
              <Route path="/stories/:slug" element={<StoryPage />} />
              <Route path="/family/car-games" element={<CarGames />} />
              <Route path="/family/move" element={<MoveChallenge />} />
              <Route path="/family/pocket-money" element={<PocketMoney />} />
              <Route path="/discover" element={<DiscoverHub />} />
              <Route path="/discover/israel-map" element={<IsraelMapPage />} />
              <Route path="/discover/capitals" element={<CapitalsPage />} />
              <Route path="/discover/solar-system" element={<SolarSystem />} />
              <Route path="/discover/human-body" element={<HumanBody />} />
              <Route path="/emoji" element={<EmojiLibrary />} />
              <Route path="/emoji/israeli" element={<IsraeliIcons />} />
              <Route path="/emoji/for/:slug" element={<EmojiSituation />} />
              <Route path="/emoji/:category" element={<EmojiLibrary />} />
              <Route path="/teoria" element={<TeoriaPage />} />
              <Route path="/signs" element={<SignsHub />} />
              <Route path="/signs/game" element={<SignsGame />} />
              <Route path="/signs/theory" element={<SignsTheory />} />
              <Route path="/signs/:number" element={<SignPage />} />
              <Route path="/flags" element={<FlagsHub />} />
              <Route path="/flags/quiz" element={<FlagsQuiz />} />
              <Route path="/flags/print" element={<FlagsPrint />} />
              <Route path="/flags/continents/:continent" element={<FlagsContinent />} />
              <Route path="/flags/:code" element={<CountryFlagPage />} />
              <Route path="/food" element={<FoodHub />} />
              <Route path="/food/school-lunch" element={<SchoolLunch />} />
              <Route path="/food/lunch-planner" element={<LunchPlanner />} />
              <Route path="/food/healthy-snacks" element={<HealthySnacks />} />
              <Route path="/food/kids-breakfast" element={<KidsBreakfast />} />
              <Route path="/food/kids-recipes" element={<KidsRecipes />} />
              <Route path="/food/kids-recipes/:slug" element={<KidsRecipe />} />
              <Route path="/food/kitchen-science" element={<KitchenScience />} />
              <Route path="/food/kitchen-science/:slug" element={<Experiment />} />
              <Route path="/printables/lunchbox-notes" element={<LunchboxNotes />} />
              <Route path="/printables/allergy-signs" element={<AllergySigns />} />
              <Route path="/printables/classroom-signs" element={<ClassroomSigns />} />
              <Route path="/printables/classroom-decor" element={<ClassroomDecor />} />
              <Route path="/printables/my-book" element={<MyBookComic />} />
              <Route path="/printables/comic" element={<MyBookComic mode="comic" />} />
              <Route path="/printables/classroom-decor/:slug" element={<ClassroomDecor />} />
              <Route path="/printables/mazes" element={<MazesPage />} />
              <Route path="/logic-puzzles" element={<LogicHub />} />
              <Route path="/logic-puzzles/kids" element={<LogicLevelPage key="kids" variant="kids" />} />
              <Route path="/logic-puzzles/easy" element={<LogicLevelPage key="easy" variant="easy" />} />
              <Route path="/logic-puzzles/hard" element={<LogicLevelPage key="hard" variant="hard" />} />
              <Route path="/logic-puzzles/print" element={<LogicPrintPage />} />
              <Route path="/logic-puzzles/solutions" element={<LogicSolutionsPage />} />
              <Route path="/printables/school-supplies-list" element={<SchoolSuppliesList />} />
              <Route path="/printables/:slug" element={<PrintableCategory />} />
              <Route path="/tools" element={<ToolsIndex />} />
              <Route path="/tools/birthday-famous" element={<BirthdayFamous />} />
              <Route path="/tools/experiment-maker" element={<ExperimentMaker />} />
              <Route path="/tools/riddles" element={<Riddles />} />
              <Route path="/tools/secret-codes" element={<SecretCodes />} />
              <Route path="/riddles" element={<Riddles />} />
              <Route path="/games/riddles" element={<Riddles />} />
              <Route path="/tools/trivia-quiz" element={<TriviaQuiz />} />
              <Route path="/trivia" element={<TriviaQuiz />} />
              <Route path="/trick-questions" element={<TrickQuestions />} />
              <Route path="/buga-run" element={<BugaRun />} />
              <Route path="/trivia/topics" element={<TriviaTopicsHub />} />
              <Route path="/trivia/with-answers" element={<TriviaWithAnswers />} />
              <Route path="/trivia/with-answers/:section" element={<TriviaWithAnswers />} />
              <Route path="/trivia/:slug" element={<TriviaTopic />} />
              <Route path="/birthday-greetings" element={<GreetingsHub />} />
              <Route path="/greetings/:slug" element={<GreetingPage />} />
              <Route path="/questions" element={<QuestionsHub />} />
              <Route path="/questions/:slug" element={<QuestionsPage />} />
              <Route path="/quiz" element={<TriviaQuiz />} />
              <Route path="/tools/quiz" element={<TriviaQuiz />} />
              <Route path="/tools/trivia" element={<TriviaQuiz />} />
              <Route path="/games/buga-trivia" element={<TriviaQuiz />} />
              <Route path="/tools/buga-town" element={<BugaTown />} />
              <Route path="/buga-town" element={<BugaTown />} />
              <Route path="/bugatown" element={<BugaTown />} />
              <Route path="/buga-town-game" element={<BugaTown />} />
              <Route path="/games/buga-town" element={<BugaTown />} />
              <Route path="/tools/escape-rooms" element={<EscapeRooms />} />
              <Route path="/tools/escape-rooms/topic/:slug" element={<EscapeCollection />} />
              <Route path="/tools/escape-rooms/:roomId" element={<EscapeRooms />} />
              <Route path="/escape-rooms" element={<EscapeRooms />} />
              <Route path="/escape-room" element={<EscapeRooms />} />
              <Route path="/tools/escape-room" element={<EscapeRooms />} />
              <Route path="/games/escape-room" element={<EscapeRooms />} />
              <Route path="/games/escape-rooms" element={<EscapeRooms />} />
              <Route path="/tools/dice" element={<Dice />} />
              <Route path="/tools/dice/dnd" element={<DndDice />} />
              <Route path="/tools/dice/:preset" element={<DicePresetPage />} />
              <Route path="/tools/random-number" element={<RandomNumber />} />
              <Route path="/dice-games" element={<DiceGamesIndex />} />
              <Route path="/dice-games/:slug" element={<DiceGamePage />} />
              <Route path="/rubiks-cube" element={<RubiksCube />} />
              <Route path="/holidays" element={<HolidaysHub />} />
              <Route path="/holidays/countdown" element={<HolidayCountdown />} />
              <Route path="/holidays/year-poster" element={<HolidayYearPoster />} />
              <Route path="/holidays/shabbat-parents" element={<ShabbatParents />} />
              <Route path="/horoscope" element={<Horoscope />} />
              <Route path="/blessings" element={<Brachot />} />
              <Route path="/blessings/:slug" element={<Brachot />} />
              <Route path="/holidays/blessings" element={<HolidayBlessings />} />
              <Route path="/holidays/blessings/:slug" element={<HolidayBlessings />} />
              <Route path="/holidays/family-day" element={<FamilyDay />} />
              <Route path="/holidays/hebrew-language-day" element={<HebrewLanguageDay />} />
              <Route path="/holidays/novy-god" element={<NovyGod />} />
              <Route path="/holidays/novy-god/greetings" element={<NovyGodGreetings />} />
              <Route path="/holidays/novy-god/print/:id" element={<NovyGodSheetPage />} />
              <Route path="/holidays/novy-god/:slug" element={<NovyGodTopic />} />
              <Route path="/ru/novyj-god" element={<NovyGodRu />} />
              <Route path="/holidays/hanukkah" element={<HanukkahHub />} />
              <Route path="/holidays/hanukkah/candle-times" element={<HanukkahCandleTimes />} />
              <Route path="/holidays/hanukkah/grade" element={<HanukkahGradeIndex />} />
              <Route path="/holidays/hanukkah/grade/:gradeSlug" element={<HanukkahGrade />} />
              <Route path="/holidays/hanukkah/sevivon" element={<Sevivon />} />
              <Route path="/holidays/hanukkah/songs" element={<HanukkahSongs />} />
              <Route path="/holidays/hanukkah/cut-out-hanukkiah" element={<HanukkiahCutOut />} />
              <Route path="/holidays/hanukkah/toddler-story" element={<HanukkahToddlerStory />} />
              <Route path="/holidays/hanukkah/hanukkiah-tour" element={<HanukkiahTour />} />
              <Route path="/holidays/hanukkah/host-home" element={<HanukkahHostHome />} />
              <Route path="/holidays/hanukkah/candle-lighting" element={<HanukkahCandleLighting />} />
              <Route path="/holidays/hanukkah/greetings" element={<HanukkahGreetings />} />
              <Route path="/holidays/hanukkah/math" element={<HanukkahMath />} />
              <Route path="/holidays/hanukkah/kindergarten-stories" element={<HanukkahKindergartenStories />} />
              <Route path="/holidays/hanukkah/match-game" element={<HanukkahMatchGame />} />
              <Route path="/holidays/hanukkah/circle-time" element={<HanukkahCircleTime />} />
              <Route path="/holidays/hanukkah/decorations" element={<HanukkahDecorations />} />
              <Route path="/holidays/arab-holidays/:slug" element={<ArabHoliday />} />
              <Route path="/holidays/arab-holidays" element={<ArabHolidays />} />
              <Route path="/guides/first-aid-kids" element={<FirstAidKids />} />
              <Route path="/classroom/kids-yoga" element={<KidsYoga />} />
              <Route path="/learn/hebrew-for-olim" element={<HebrewForOlim />} />
              <Route path="/guides/dyslexia-kids" element={<DyslexiaKids />} />
              <Route path="/guides/adhd-kids" element={<AdhdKids />} />
              <Route path="/printables/healthy-snack-planner" element={<HealthySnackPlanner />} />
              <Route path="/holidays/ramadan" element={<Ramadan />} />
              <Route path="/holidays/hanukkah/escape-room" element={<HanukkahEscapeRoom />} />
              <Route path="/holidays/hanukkah/learn" element={<HanukkahLearn />} />
              <Route path="/holidays/hanukkah/learn/:topic" element={<HanukkahLearn />} />
              <Route path="/holidays/hanukkah/quiz" element={<HolidayRoute key="hanukkah-quiz" slug="hanukkah" kind="quiz" />} />
              <Route path="/holidays/hanukkah/coloring" element={<HolidayRoute key="hanukkah-coloring" slug="hanukkah" kind="coloring" />} />
              <Route path="/holidays/hanukkah/worksheets" element={<HolidayRoute key="hanukkah-worksheets" slug="hanukkah" kind="worksheets" />} />
              <Route path="/holidays/hanukkah/what-to-do" element={<HolidayRoute key="hanukkah-what-to-do" slug="hanukkah" kind="what-to-do" />} />
              <Route path="/holidays/tu-bishvat" element={<TuBishvatHub />} />
              <Route path="/holidays/tu-bishvat/seven-species" element={<SevenSpecies />} />
              <Route path="/holidays/tu-bishvat/seder" element={<TuBishvatSeder />} />
              <Route path="/holidays/tu-bishvat/grade" element={<TuBishvatGrade />} />
              <Route path="/holidays/tu-bishvat/quiz" element={<HolidayRoute key="tu-bishvat-quiz" slug="tu-bishvat" kind="quiz" />} />
              <Route path="/holidays/tu-bishvat/coloring" element={<HolidayRoute key="tu-bishvat-coloring" slug="tu-bishvat" kind="coloring" />} />
              <Route path="/holidays/tu-bishvat/worksheets" element={<HolidayRoute key="tu-bishvat-worksheets" slug="tu-bishvat" kind="worksheets" />} />
              <Route path="/holidays/tu-bishvat/what-to-do" element={<HolidayRoute key="tu-bishvat-what-to-do" slug="tu-bishvat" kind="what-to-do" />} />
              <Route path="/holidays/tu-bishvat/match-game" element={<TuBishvatMatchGame />} />
              <Route path="/holidays/tu-bishvat/my-tree" element={<TuBishvatMyTree />} />
              <Route path="/holidays/tu-bishvat/math" element={<TuBishvatMath />} />
              <Route path="/holidays/tu-bishvat/escape-room" element={<TuBishvatEscapeRoom />} />
              <Route path="/holidays/tu-bishvat/learn" element={<TuBishvatLearn />} />
              <Route path="/holidays/tu-bishvat/learn/:topic" element={<TuBishvatLearn />} />
              <Route path="/holidays/tu-bishvat/circle-time" element={<TuBishvatCircleTime />} />
              <Route path="/holidays/tu-bishvat/kindergarten-stories" element={<TuBishvatKindergartenStories />} />
              <Route path="/holidays/tu-bishvat/word-search" element={<HolidayRoute key="tu-bishvat-word-search" slug="tu-bishvat" kind="word-search" />} />
              <Route path="/holidays/tu-bishvat/crafts" element={<HolidayRoute key="tu-bishvat-crafts" slug="tu-bishvat" kind="crafts" />} />
              <Route path="/tu-bishvat" element={<Navigate to="/holidays/tu-bishvat" replace />} />
              <Route path="/holidays/sigd/special-ed-grade-3" element={<SigdSpecialEd />} />
              <Route path="/holidays/purim/costumes" element={<PurimCostumes />} />
              <Route path="/holidays/purim/math" element={<PurimMath />} />
              <Route path="/holidays/pesach/math" element={<PesachMath />} />
              <Route path="/holidays/pesach/match-game" element={<PesachMatchGame />} />
              <Route path="/holidays/pesach/afikoman" element={<PesachAfikoman />} />
              <Route path="/holidays/pesach/escape-room" element={<PesachEscapeRoom />} />
              <Route path="/holidays/pesach/learn" element={<PesachLearn />} />
              <Route path="/holidays/pesach/learn/:topic" element={<PesachLearn />} />
              <Route path="/holidays/pesach/circle-time" element={<PesachCircleTime />} />
              <Route path="/holidays/pesach/kindergarten-stories" element={<PesachKindergartenStories />} />
              <Route path="/holidays/pesach/greetings" element={<PesachGreetings />} />
              <Route path="/holidays/pesach/word-search" element={<HolidayRoute key="pesach-word-search" slug="pesach" kind="word-search" />} />
              <Route path="/holidays/purim/match-game" element={<PurimMatchGame />} />
              <Route path="/holidays/purim/escape-room" element={<PurimEscapeRoom />} />
              <Route path="/holidays/purim/learn" element={<PurimLearn />} />
              <Route path="/holidays/purim/learn/:topic" element={<PurimLearn />} />
              <Route path="/holidays/purim/circle-time" element={<PurimCircleTime />} />
              <Route path="/holidays/purim/kindergarten-stories" element={<PurimKindergartenStories />} />
              <Route path="/holidays/purim/greetings" element={<PurimGreetings />} />
              <Route path="/holidays/purim/word-search" element={<HolidayRoute key="purim-word-search" slug="purim" kind="word-search" />} />
              <Route path="/holidays/purim/costumes/babies" element={<PurimCostumesAudience audience="babies" />} />
              <Route path="/holidays/purim/costumes/adults" element={<PurimCostumesAudience audience="adults" />} />
              <Route path="/holidays/purim/costumes/women" element={<PurimCostumesAudience audience="women" />} />
              <Route path="/holidays/purim/mishloach-manot-draw" element={<SecretFriend key="purim" variant="purim" />} />
              <Route path="/holidays/rosh-chodesh" element={<RoshChodesh />} />
              <Route path="/holidays/rosh-chodesh/:month" element={<RoshChodesh />} />
              <Route path="/holidays/:slug"element={<HolidayRoute />} />
              <Route path="/holidays/:slug/:kind" element={<HolidayRoute />} />
              <Route path="/purim" element={<Navigate to="/holidays/purim" replace />} />
              <Route path="/sevivon" element={<Navigate to="/holidays/hanukkah/sevivon" replace />} />
              <Route path="/hanukkah" element={<Navigate to="/holidays/hanukkah" replace />} />
              <Route path="/tools/rubiks-cube" element={<RubiksCube />} />
              <Route path="/dice" element={<Dice />} />
              <Route path="/tools/coin-flip" element={<CoinFlip />} />
              <Route path="/coin-flip" element={<CoinFlip />} />
              {MINI_SLUGS.map(slug => <Route key={slug} path={`/tools/${slug}`} element={<MiniToolPage slug={slug} />} />)}
              <Route path="/tools/hours-calculator" element={<HoursCalculator />} />
              <Route path="/tools/date-calculator" element={<DateCalculator />} />
              <Route path="/tools/world-clock" element={<WorldClock />} />
              <Route path="/tools/word-count" element={<WordCount />} />
              <Route path="/tools/countdown-timer" element={<CountdownTimer />} />
              <Route path="/tools/shirt-designer" element={<ShirtDesigner />} />
              <Route path="/tools/shirt-designer/israel" element={<ShirtDesigner key="israel" israel />} />
              <Route path="/tools/flip-clock" element={<FlipClock />} />
              <Route path="/tools/album" element={<AlbumPage />} />
              <Route path="/tools/album/:event" element={<AlbumPage />} />
              <Route path="/tools/collage" element={<CollagePage />} />
              <Route path="/tools/collage/:kind" element={<CollagePage />} />
              <Route path="/tools/stopwatch" element={<Stopwatch />} />
              <Route path="/tools/qr-code" element={<QrCodeMaker />} />
              <Route path="/tools/resume" element={<ResumeBuilder />} />
              <Route path="/tools/shifts" element={<ShiftPlanner />} />
              <Route path="/tools/document" element={<DocEditor />} />
              <Route path="/tools/document/:template" element={<DocEditor />} />
              <Route path="/tools/image" element={<ImageStudio />} />
              <Route path="/tools/image/:action" element={<ImageStudio />} />
              <Route path="/tools/pdf" element={<PdfStudio />} />
              <Route path="/tools/pdf/:action" element={<PdfStudio />} />
              <Route path="/tools/currency" element={<CurrencyConverter />} />
              <Route path="/tools/vat" element={<VatCalculator />} />
              <Route path="/tools/tip-calculator" element={<TipCalculator />} />
              <Route path="/tools/keyboard-fix" element={<KeyboardFix />} />
              <Route path="/tools/keyboard" element={<OnlineKeyboard />} />
              <Route path="/tools/emoji" element={<EmojiKeyboard />} />
              <Route path="/tools/shopping-list" element={<ShoppingList />} />
              <Route path="/tools/shopping-list/:code" element={<ShoppingList />} />
              <Route path="/tools/calculator" element={<ScientificCalculator />} />
              <Route path="/tools/percent-calculator" element={<PercentCalculator />} />
              <Route path="/tools/timer" element={<CountdownTimer />} />
              <Route path="/timer" element={<CountdownTimer />} />
              <Route path="/countdown" element={<CountdownTimer />} />
              <Route path="/tools/scoreboard" element={<Scoreboard />} />
              <Route path="/scoreboard" element={<Scoreboard />} />
              <Route path="/tools/team-generator" element={<TeamGenerator />} />
              <Route path="/team-generator" element={<TeamGenerator />} />
              <Route path="/tools/random-picker" element={<RandomPicker />} />
              <Route path="/tools/wheel" element={<RandomPicker />} />
              <Route path="/random-picker" element={<RandomPicker />} />
              <Route path="/wheel" element={<RandomPicker />} />
              <Route path="/tools/truth-or-dare" element={<TruthOrDare />} />
              <Route path="/truth-or-dare" element={<TruthOrDare />} />
              <Route path="/tools/truth-or-buga" element={<TruthOrDare />} />
              <Route path="/truth-or-buga" element={<TruthOrDare />} />
              <Route path="/emet-o-buga" element={<TruthOrDare />} />
              <Route path="/emet-or-buga" element={<TruthOrDare />} />
              <Route path="/games/emet-o-buga" element={<TruthOrDare />} />
              <Route path="/games/truth-or-buga" element={<TruthOrDare />} />
              <Route path="/tools/spin-the-bottle" element={<SpinBottle />} />
              <Route path="/spin-the-bottle" element={<SpinBottle />} />
              <Route path="/tools/drawing-prompt" element={<DrawingPrompt />} />
              <Route path="/drawing-prompt" element={<DrawingPrompt />} />
              <Route path="/tools/joke" element={<Joke />} />
              <Route path="/jokes" element={<Joke />} />
              <Route path="/joke" element={<Joke />} />
              <Route path="/tools/bingo-maker" element={<BingoMaker />} />
              <Route path="/tools/worksheet-maker" element={<WorksheetMaker />} />
              <Route path="/tools/eretz-ir" element={<EretzIr />} />
              <Route path="/eretz-ir" element={<EretzIr />} />
              <Route path="/games/eretz-ir-buga" element={<EretzIr />} />
              <Route path="/tools/bingo" element={<BingoMaker />} />
              <Route path="/bingo" element={<BingoMaker />} />
              <Route path="/bingo-maker" element={<BingoMaker />} />
              <Route path="/games/buga-bingo" element={<BingoMaker />} />
              <Route path="/games/bingo" element={<BingoMaker />} />
              <Route path="/tools/word-search-maker" element={<WordSearchMaker />} />
              <Route path="/tools/crossword-maker" element={<CrosswordMaker />} />
              <Route path="/tools/vocab-quiz-maker" element={<VocabQuizMaker />} />
              <Route path="/iq-test" element={<IqTest />} />
              <Route path="/personality-test" element={<PersonalityTest />} />
              <Route path="/pro" element={<ProPage />} />
              <Route path="/iq-test/quest" element={<IqQuest />} />
              <Route path="/iq-test/motion" element={<MotionRaces />} />
              <Route path="/rare-answer" element={<RareAnswer />} />
              <Route path="/tools/nikud-keyboard" element={<NikudKeyboard />} />
              <Route path="/tools/nakdan" element={<Nakdan />} />
              <Route path="/hebrew-calendar" element={<HebrewCalendarPage />} />
              <Route path="/omer" element={<OmerCount />} />
              <Route path="/movies-for-kids" element={<LandingGuide />} />
              <Route path="/crafts" element={<LandingGuide />} />
              <Route path="/learn/english/by-grade" element={<LandingGuide />} />
              <Route path="/family/baby-development" element={<LandingGuide />} />
              <Route path="/speech/parents/language-milestones" element={<SpeechLanguageMilestones />} />
              <Route path="/speech/parents/sound-acquisition" element={<SpeechSoundAcquisition />} />
              <Route path="/speech/parents/stuttering" element={<SpeechStuttering />} />
              <Route path="/tools/quadratic-equation" element={<QuadraticSolver />} />
              <Route path="/hebrew-calendar/:year" element={<HebrewCalendarPage />} />
              <Route path="/card-games" element={<CardGamesHub />} />
              <Route path="/card-games/:slug" element={<CardGamePage />} />
              <Route path="/tools/bring-list" element={<BringList />} />
              <Route path="/tools/emoji-studio" element={<EmojiStudio />} />
              <Route path="/bring-list" element={<BringList />} />
              <Route path="/l/:code" element={<BringList />} />
              <Route path="/tools/sign-up" element={<SignupSheet />} />
              <Route path="/tools/hasaot" element={<HasaotPage />} />
              <Route path="/tools/hasaot/school" element={<HasaotPage id="school" />} />
              <Route path="/tools/hasaot/hugim" element={<HasaotPage id="club" />} />
              <Route path="/tools/hasaot/week" element={<HasaotWeek />} />
              <Route path="/tools/google-review-qr" element={<GoogleReviewQr />} />
              <Route path="/tools/video-maker" element={<VideoStudioPage />} />
              <Route path="/brain-training" element={<BrainTraining />} />
              <Route path="/tools/memory-movie" element={<MemoryMovie />} />
              <Route path="/tools/photo-video" element={<PhotoVideo />} />
              <Route path="/hr/:code" element={<SignupSheet />} />
              <Route path="/rsvp" element={<Rsvp />} />
              <Route path="/rsvp/:type" element={<RsvpTypePage />} />
              <Route path="/vaad" element={<VaadHub />} />
              <Route path="/vaad/budget" element={<VaadBudget />} />
              <Route path="/vaad/fundraising" element={<VaadFundraising />} />
              <Route path="/vaad/teens" element={<VaadTeens />} />
              <Route path="/meet" element={<SharedSpaces kind="meet" />} />
              <Route path="/parent-meetings" element={<SharedSpaces kind="parents" />} />
              <Route path="/family-help" element={<SharedSpaces kind="help" />} />
              <Route path="/party-album" element={<SharedSpaces kind="album" />} />
              <Route path="/t/:code" element={<SharedSpaces />} />
              <Route path="/r/:code" element={<Rsvp />} />
              <Route path="/secret-friend" element={<SecretFriend />} />
              <Route path="/g/:code" element={<SecretFriend />} />
              <Route path="/thank-you-wall" element={<ThankYouWall />} />
              <Route path="/w/:code" element={<ThankYouWall />} />
              <Route path="/hanukkiah" element={<SharedHanukkiah />} />
              <Route path="/hanukkiah/:code" element={<SharedHanukkiah />} />
              <Route path="/crossword" element={<CrosswordMaker />} />
              <Route path="/tools/crossword-solver" element={<CrosswordSolver />} />              <Route path="/tools/word-search" element={<WordSearchMaker />} />
              <Route path="/word-search" element={<WordSearchMaker />} />
              <Route path="/word-search-maker" element={<WordSearchMaker />} />
              <Route path="/tools/scavenger-hunt-maker" element={<ScavengerHuntMaker />} />
              <Route path="/tools/scavenger-hunt" element={<ScavengerHuntMaker />} />
              <Route path="/scavenger-hunt" element={<ScavengerHuntMaker />} />
              <Route path="/treasure-hunt" element={<ScavengerHuntMaker />} />
              <Route path="/treasure-hunt/qr" element={<QrTreasureHunt />} />
              <Route path="/treasure-hunt/qr/play" element={<QrTreasureHunt />} />
              <Route path="/gifts" element={<GiftsIndex />} />
              <Route path="/gifts/boy" element={<Navigate to="/gifts" replace />} />
              <Route path="/gifts/girl" element={<Navigate to="/gifts" replace />} />
              <Route path="/gifts/under-50" element={<GiftsIndex />} />
              <Route path="/gifts/under-100" element={<GiftsIndex />} />
              <Route path="/gifts/teacher-end-of-year" element={<TeacherGiftPage />} />
              <Route path="/gifts/gananet" element={<GananetGiftPage />} />
              <Route path="/gifts/hanukkah-staff" element={<HanukkahStaffGift />} />
              <Route path="/gifts/siddur-party" element={<SiddurPartyGift />} />
              <Route path="/gifts/hanukkah-kids" element={<HanukkahKidsGift />} />
              <Route path="/gifts/tu-bishvat-kids" element={<TuBishvatKidsGift />} />
              <Route path="/gifts/teacher-day" element={<TeacherDayGift />} />
              <Route path="/gifts/family-day" element={<FamilyDayGift />} />
              <Route path="/gifts/teacher-day-workshop" element={<TeacherDayWorkshop />} />
              <Route path="/gifts/:age" element={<AgeGiftPage />} />
              <Route path="/recommended" element={<RecommendedHub />} />
              <Route path="/recommended/travel" element={<RecommendedGuide id="travel" />} />
              <Route path="/recommended/party" element={<RecommendedGuide id="party" />} />
              <Route path="/recommended/crafts" element={<RecommendedGuide id="crafts" />} />
              <Route path="/recommended/speech" element={<RecommendedGuide id="speech" />} />
              <Route path="/recommended/teacher" element={<RecommendedGuide id="teacher" />} />
              <Route path="/recommended/hanukkah" element={<RecommendedGuide id="hanukkah" />} />
              <Route path="/recommended/teacher-gift" element={<RecommendedGuide id="teacher-gift" />} />
              <Route path="/guides" element={<GuidesIndex />} />
              <Route path="/guides/birthday-in-kindergarten" element={<GanBirthdayGuide />} />
              <Route path="/guides/:slug" element={<GuidePage />} />
              <Route path="/compare/home-vs-venue" element={<IdeasHub />} />
              <Route path="/compare/entertainer-vs-diy" element={<IdeasHub />} />
              <Route path="/songs/birthday-songs" element={<IdeasHub />} />
              <Route path="/birthday-songs" element={<IdeasHub />} />
              <Route path="/blog" element={<BlogIndex />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/game-of-the-day" element={<GamesIndex />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/faq/:topic" element={<FaqTopic />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/accessibility" element={<Accessibility />} />
              <Route path="/admin/login" element={<OwnerLogin><OwnerActivityReport /></OwnerLogin>} />
              <Route path="/admin/activity" element={<OwnerLogin><OwnerActivityReport /></OwnerLogin>} />
              <Route path="/admin/recordings" element={<OwnerLogin><OwnerRecordings /></OwnerLogin>} />
              <Route path="/admin/mini" element={<OwnerLogin><OwnerMini /></OwnerLogin>} />
              <Route path="/admin/board" element={<OwnerLogin><OwnerBoard /></OwnerLogin>} />
              <Route path="/admin/suppliers" element={<OwnerLogin><AdminSuppliers /></OwnerLogin>} />
              {import.meta.env.VITE_TEST_OWNER_CLAIMS && <Route path="/__test/admin-suppliers" element={<AdminSuppliers />} />}
              <Route path="/suppliers" element={<SuppliersIndex />} />
              <Route path="/suppliers/me" element={<SupplierAccount />} />
              <Route path="/suppliers/join" element={<SupplierAccount />} />
              <Route path="/suppliers/category/:type" element={<SupplierCategory />} />
              <Route path="/suppliers/:slug" element={<SupplierPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/experts" element={<Experts />} />
              <Route path="/advertise" element={<Advertise />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/editorial-policy" element={<EditorialPolicy />} />
              <Route path="/parasha" element={<ParashaHub />} />
              <Route path="/shabbat-activities" element={<ShabbatActivitiesHub />} />
              <Route path="/shabbat-activities/pack" element={<ShabbatPackPage />} />
              <Route path="/shabbat-activities/:slug" element={<ShabbatActivityPage />} />
              <Route path="/shabbat-times" element={<ShabbatTimesHub />} />
              <Route path="/mail-preferences" element={<MailPreferences />} />
              <Route path="/shabbat-times/:city" element={<ShabbatCityPage />} />
              <Route path="/parasha/:slug" element={<ParashaPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense></div>
          </PageErrorBoundary>
        </Layout></NavigationHistoryProvider>
      </BrowserRouter>
    </HelmetProvider>
  )
}
