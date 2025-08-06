
import React, { useState, useEffect, useMemo } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { WorldCreationState, GameState, Skill, LustModeFlavor } from '../../types';
import { useGameEngine } from '../../hooks/useGameEngine';
import CharacterSheet from '../game/CharacterSheet';
import StoryLog from '../game/StoryLog';
import ChoiceBox from '../game/ChoiceBox';
import Button from '../ui/Button';
import TokenCounter from '../game/TokenCounter';
import ExitConfirmationModal from '../game/ExitConfirmationModal';
import * as GameSaveService from '../../services/GameSaveService';
import NpcCodex from '../game/NpcCodex';
import RequestCounter from '../game/RequestCounter';
import IntroductoryModal from '../game/IntroductoryModal';
import { BookIcon } from '../icons/BookIcon';
import SkillCodex from '../game/SkillCodex';
import SkillAcquisitionModal from '../game/SkillAcquisitionModal';
import ConfirmationModal from '../ui/ConfirmationModal';
import PowerCreationModal from '../game/PowerCreationModal';
import { WandIcon } from '../icons/WandIcon';
import StatEditModal from '../game/StatEditModal';


interface GameScreenProps {
  onBackToMenu: () => void;
  initialData: WorldCreationState | GameState;
  settingsHook: ReturnType<typeof useSettings>;
}

type LeftPanelTab = 'info' | 'skills';

const GameScreen: React.FC<GameScreenProps> = ({ onBackToMenu, initialData, settingsHook }) => {
  const { 
      gameState, isLoading, error, handlePlayerChoice, initializeGame, 
      lastTurnTokenCount, totalTokenCount, triggerSaveToFile, 
      skillToLearn, confirmLearnSkill, declineLearnSkill, manuallyAcquireSkill,
      createPowerFromDescription,
      toggleNpcProtection, reorderNpc, npcToDelete, requestNpcDeletion, confirmNpcDeletion, cancelNpcDeletion,
      editingStat, deletingStat, requestStatEdit, cancelStatEdit, confirmStatEdit, requestStatDelete, cancelStatDelete, confirmStatDelete
  } = useGameEngine(initialData, settingsHook);
  
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isPowerCreationModalOpen, setIsPowerCreationModalOpen] = useState(false);
  const [isLogicModeOn, setIsLogicModeOn] = useState(true);
  const [lustModeFlavor, setLustModeFlavor] = useState<LustModeFlavor | null>(null);
  const [isIntroModalOpen, setIsIntroModalOpen] = useState(false);
  const [isGameInitialized, setIsGameInitialized] = useState(false);
  const [activeLeftTab, setActiveLeftTab] = useState<LeftPanelTab>('info');
  const [customAction, setCustomAction] = useState('');
  const [isActionsPanelCollapsed, setIsActionsPanelCollapsed] = useState(false);
  
  const isNewGame = useMemo(() => initialData && !('history' in initialData), [initialData]);

  useEffect(() => {
    if (isNewGame) {
      setIsIntroModalOpen(true);
    } else {
      setIsGameInitialized(true);
    }
  }, [isNewGame]);

  const handleIntroModalClose = () => {
    setIsIntroModalOpen(false);
    if (isNewGame && !isGameInitialized) {
      initializeGame();
      setIsGameInitialized(true);
    }
  };

  const handleCreatePower = async (data: {name: string, description: string}) => {
    setIsPowerCreationModalOpen(false);
    await createPowerFromDescription(data.name, data.description);
  };

  const latestTurn = gameState?.history[gameState.history.length - 1];
  
  const handleSaveAndExit = () => {
    if (gameState) {
      GameSaveService.saveToLocalStorage(gameState);
    }
    onBackToMenu();
  };
  
  const doPlayerChoice = (choice: string) => {
    handlePlayerChoice(choice, isLogicModeOn, lustModeFlavor);
    setCustomAction(''); // Clear input after any action
  };

  const handleUseSkill = (skill: Skill, abilityName: string) => {
     setCustomAction(`Sử dụng kỹ năng: ${skill.name} - ${abilityName}.`);
  };

  const totalRequests = gameState ? gameState.history.length * 2 : (isGameInitialized ? 2 : 0);
  const worldContextForModal = gameState?.worldContext || (isNewGame ? initialData as WorldCreationState : null);


  const TabButton: React.FC<{ tabId: LeftPanelTab; currentTab: LeftPanelTab; onClick: (tabId: LeftPanelTab) => void; children: React.ReactNode }> = ({ tabId, currentTab, onClick, children }) => {
    const isActive = tabId === currentTab;
    return (
        <button
            onClick={() => onClick(tabId)}
            className={`flex-1 py-2 text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                isActive 
                    ? 'text-white bg-[#e02585] shadow-[0_0_8px_rgba(224,37,133,0.5)]' 
                    : 'text-[#a08cb6] bg-black/20 hover:bg-white/10'
            }`}
        >
            {children}
        </button>
    );
  };


  return (
    <div className="relative h-screen bg-[#120c18] text-[#e8dff5] flex flex-col p-4 overflow-hidden">
       <div className="absolute inset-0 theme-sensual-bg opacity-70"></div>
       <style>{`
        .theme-sensual-bg {
          background-image: radial-gradient(circle at top right, rgba(127, 59, 155, 0.4), transparent 40%),
                            radial-gradient(circle at bottom left, rgba(224, 37, 133, 0.3), transparent 50%);
        }
        .main-grid {
          grid-template-columns: 35% 1fr 25%;
        }
        .title-glow {
            animation: title-pulse 5s ease-in-out infinite;
        }
        @keyframes title-pulse {
            0%, 100% {
                text-shadow: 
                    0 0 5px rgba(255, 255, 255, 0.7), 
                    0 0 10px rgba(224, 37, 133, 0.8), 
                    0 0 20px rgba(224, 37, 133, 0.6), 
                    0 0 40px rgba(224, 37, 133, 0.4);
            }
            50% {
                text-shadow: 
                    0 0 8px rgba(255, 255, 255, 0.9), 
                    0 0 18px rgba(224, 37, 133, 1), 
                    0 0 30px rgba(224, 37, 133, 0.8), 
                    0 0 55px rgba(224, 37, 133, 0.6);
            }
        }
       `}</style>
      
      <header className="relative w-full flex-shrink-0 mb-4 z-10">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white tracking-wider title-glow">Bách Mật Sáng Thế Giả</h1>
            <div className="flex items-center gap-4">
              {isGameInitialized && (
                   <button onClick={() => setIsPowerCreationModalOpen(true)} className="flex items-center gap-2 text-sm text-[#a08cb6] bg-gradient-to-br from-[#1d1526] to-[#2a2135] rounded-lg px-3 py-1.5 border border-solid border-[#e02585]/50 whitespace-nowrap hover:from-[#2a2135] hover:to-[#3a2d47] hover:text-white hover:border-[#e02585] transition-all duration-300 shadow-md" title="Sáng Tạo Năng Lực">
                       <WandIcon />
                       <span>Sáng Tạo Năng Lực</span>
                   </button>
              )}
              {worldContextForModal && (
                  <button onClick={() => setIsIntroModalOpen(true)} className="flex items-center gap-2 text-sm text-[#a08cb6] bg-[#1d1526]/80 rounded-lg px-3 py-1.5 border border-solid border-[#3a2d47]/50 whitespace-nowrap hover:bg-white/10 hover:text-white transition-colors" title="Sổ Tay Vị Diện">
                      <BookIcon />
                      <span>Sổ Tay</span>
                  </button>
              )}
              <TokenCounter lastTurn={lastTurnTokenCount} total={totalTokenCount} />
              <RequestCounter count={totalRequests} />
              <Button onClick={triggerSaveToFile} variant="secondary" className="w-auto !py-2 !px-4 !text-sm" disabled={!isGameInitialized}>Tải File Lưu</Button>
              <Button onClick={() => setIsExitModalOpen(true)} variant="secondary" className="w-auto !py-2 !px-4 !text-sm">Thoát</Button>
            </div>
          </div>
      </header>

      <main className="relative z-10 flex-grow grid main-grid gap-4 w-full min-h-0">
        <div className="flex flex-col h-full min-h-0 bg-[#1d1526]/80 rounded-2xl border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)]">
            <div className="flex-shrink-0 flex overflow-hidden rounded-t-xl">
                 <TabButton tabId="info" currentTab={activeLeftTab} onClick={setActiveLeftTab}>Nhân Vật</TabButton>
                 <TabButton tabId="skills" currentTab={activeLeftTab} onClick={setActiveLeftTab}>Kỹ Năng</TabButton>
            </div>
            <div className="flex-grow min-h-0 overflow-y-auto">
                {gameState && isGameInitialized && (
                    <>
                        <div style={{ display: activeLeftTab === 'info' ? 'block' : 'none' }}>
                             <CharacterSheet 
                                stats={gameState.playerStats} 
                                playerSkills={gameState.playerSkills}
                                isLoading={isLoading}
                                onAcquireSkill={manuallyAcquireSkill}
                                onRequestStatEdit={(statName, stat) => requestStatEdit('player', statName, stat)}
                                onRequestStatDelete={(statName) => requestStatDelete('player', statName)}
                             />
                        </div>
                        <div style={{ display: activeLeftTab === 'skills' ? 'block' : 'none' }}>
                           <SkillCodex skills={gameState.playerSkills} onUseSkill={handleUseSkill}/>
                        </div>
                    </>
                )}
            </div>
        </div>

        <div className="flex flex-col min-h-0">
            {isLoading && isGameInitialized && !skillToLearn && (
                 <div className="flex-grow flex items-center justify-center bg-[#1d1526]/80 rounded-2xl">
                    <div className="text-center">
                        <p className="text-xl animate-pulse">AI đang suy tư...</p>
                        <p className="text-sm text-gray-400 mt-2">Vui lòng chờ trong giây lát.</p>
                    </div>
                </div>
            )}
            {!isLoading && !isGameInitialized && !error && (
                 <div className="flex-grow flex items-center justify-center bg-[#1d1526]/80 rounded-2xl">
                    <div className="text-center">
                        <p className="text-xl">Chào mừng đến Vị Diện Mới</p>
                        <p className="text-sm text-gray-400 mt-2">Đọc kĩ bối cảnh và bắt đầu cuộc phiêu lưu của bạn.</p>
                    </div>
                </div>
            )}
            {error && (
                <div className="flex-grow flex items-center justify-center bg-red-900/50 rounded-2xl p-4">
                    <div className="text-center w-full max-w-full">
                        <p className="text-xl text-red-300">Đã xảy ra lỗi</p>
                        <p className="text-sm text-red-200 mt-2 whitespace-pre-wrap text-left bg-black/20 p-3 rounded-md max-w-full overflow-x-auto font-mono">{error}</p>
                         <Button onClick={onBackToMenu} variant="primary" className="mt-4 w-auto !py-2 !px-4 !text-sm">Về Menu</Button>
                    </div>
                </div>
            )}
            {gameState && isGameInitialized && !error && (
                <>
                    <div className="flex-grow bg-[#1d1526]/80 rounded-2xl overflow-y-auto p-6 min-h-0 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
                        <StoryLog history={gameState.history} />
                    </div>
                    <div className="flex-shrink-0 pt-2 flex flex-col">
                        <button
                            onClick={() => setIsActionsPanelCollapsed(!isActionsPanelCollapsed)}
                            className="w-full flex items-center justify-center gap-2 py-2 mb-2 text-sm uppercase font-rajdhani font-bold text-[#e02585] bg-[#1d1526]/80 rounded-lg border border-solid border-[#633aab]/70 hover:bg-[#e02585]/20 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#120c18] focus:ring-[#e02585]"
                            aria-expanded={!isActionsPanelCollapsed}
                            aria-controls="actions-panel"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-300 ${isActionsPanelCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                            </svg>
                            <span>{isActionsPanelCollapsed ? 'Hiện Bảng Hành Động' : 'Ẩn Bảng Hành Động'}</span>
                        </button>
                        
                        <div
                            id="actions-panel"
                            className="transition-all duration-500 ease-in-out overflow-hidden"
                            style={{ maxHeight: isActionsPanelCollapsed ? '0px' : '500px' }}
                        >
                            <ChoiceBox 
                                choices={latestTurn?.choices || []} 
                                onChoice={doPlayerChoice}
                                isLoading={isLoading || !!skillToLearn}
                                isLogicModeOn={isLogicModeOn}
                                onLogicModeChange={setIsLogicModeOn}
                                lustModeFlavor={lustModeFlavor}
                                onLustModeFlavorChange={setLustModeFlavor}
                                customAction={customAction}
                                onCustomActionChange={setCustomAction}
                            />
                        </div>
                    </div>
                </>
            )}
        </div>

        <div className="flex-shrink-0 h-full min-h-0">
            {gameState && isGameInitialized && <NpcCodex npcs={gameState.npcs} onToggleProtection={toggleNpcProtection} onDeleteRequest={requestNpcDeletion} onReorderNpc={reorderNpc} onRequestNpcStatEdit={(npcId, statName, stat) => requestStatEdit('npc', statName, stat, npcId)} onRequestNpcStatDelete={(npcId, statName) => requestStatDelete('npc', statName, npcId)} />}
        </div>
      </main>

      <ExitConfirmationModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onSaveAndExit={handleSaveAndExit}
        onExitWithoutSaving={onBackToMenu}
      />
       <PowerCreationModal
        isOpen={isPowerCreationModalOpen}
        onClose={() => setIsPowerCreationModalOpen(false)}
        onSubmit={handleCreatePower}
        isLoading={isLoading}
      />
      {worldContextForModal && (
         <IntroductoryModal
            isOpen={isIntroModalOpen}
            onClose={handleIntroModalClose}
            worldContext={worldContextForModal}
            confirmText={isGameInitialized ? "Đóng" : "Bước Vào Thế Giới"}
        />
      )}
      <SkillAcquisitionModal
          isOpen={!!skillToLearn}
          skill={skillToLearn}
          onConfirm={confirmLearnSkill}
          onDecline={declineLearnSkill}
      />
      <ConfirmationModal
        isOpen={!!npcToDelete}
        onClose={cancelNpcDeletion}
        onConfirm={confirmNpcDeletion}
        title="Xác nhận Xóa NPC"
        confirmText="Xóa Vĩnh Viễn"
        cancelText="Hủy"
        confirmVariant="primary"
      >
        <p>Hành động này sẽ xóa vĩnh viễn NPC khỏi thế giới.</p>
        <p className="font-bold mt-2">Bạn có chắc chắn muốn xóa {npcToDelete?.name} không?</p>
      </ConfirmationModal>
       <StatEditModal
        isOpen={!!editingStat}
        onClose={cancelStatEdit}
        onSave={confirmStatEdit}
        statData={editingStat ? { statName: editingStat.statName, stat: editingStat.stat } : null}
        isLoading={isLoading}
      />
      <ConfirmationModal
        isOpen={!!deletingStat}
        onClose={cancelStatDelete}
        onConfirm={confirmStatDelete}
        title="Xác nhận Xóa Chỉ Số"
        confirmText="Xóa Vĩnh Viễn"
        cancelText="Hủy"
        confirmVariant="primary"
      >
        <p>Hành động này sẽ xóa vĩnh viễn chỉ số này.</p>
        <p className="font-bold mt-2">Bạn có chắc chắn muốn xóa '{deletingStat?.statName}' không?</p>
      </ConfirmationModal>
    </div>
  );
};

export default GameScreen;