class CharacterAnimationSystem {
    constructor() {
        this.characters = new Map();

        this.availableAnimations = [
            "idle",
            "walking",
            "running",
            "jumping",
            "sitting",
            "standing",
            "waving",
            "talking",
            "laughing",
            "dancing",
            "clapping",
            "thinking",
            "reading",
            "studying",
            "eating",
            "drinking",
            "using_phone",
            "taking_photo",
            "swimming",
            "playing_sports",
            "hugging",
            "holding_hands"
        ];

        this.availableExpressions = [
            "neutral",
            "happy",
            "sad",
            "angry",
            "surprised",
            "embarrassed",
            "confident",
            "shy",
            "excited",
            "worried",
            "sleepy",
            "thinking"
        ];
    }

    registerCharacter(characterId, model = null) {
        if (!characterId) {
            return { success: false, message: "Character ID required." };
        }

        if (this.characters.has(characterId)) {
            return { success: false, message: "Character already registered." };
        }

        const mixer = model && window.THREE
            ? new THREE.AnimationMixer(model)
            : null;

        this.characters.set(characterId, {
            id: characterId,
            model,
            mixer,
            animations: {},
            currentAnimation: "idle",
            currentExpression: "neutral",
            currentAction: null,
            isMoving: false,
            isPaused: false
        });

        return { success: true, characterId };
    }

    addAnimation(characterId, animationName, clip) {
        const character = this.characters.get(characterId);

        if (!character || !character.mixer || !clip) {
            return { success: false, message: "Invalid character or animation." };
        }

        character.animations[animationName] =
            character.mixer.clipAction(clip);

        return { success: true };
    }

    playAnimation(characterId, animationName, options = {}) {
        const character = this.characters.get(characterId);

        if (!character) {
            return { success: false, message: "Character not found." };
        }

        if (!this.availableAnimations.includes(animationName)) {
            return { success: false, message: "Unknown animation." };
        }

        const nextAction = character.animations[animationName];

        if (nextAction) {
            Object.values(character.animations).forEach(action => {
                if (action !== nextAction) {
                    action.fadeOut(options.fadeDuration ?? 0.2);
                }
            });

            nextAction.reset();
            nextAction.setLoop(
                THREE.LoopRepeat,
                Infinity
            );

            nextAction.fadeIn(options.fadeDuration ?? 0.2);
            nextAction.play();
        }

        character.currentAnimation = animationName;
        character.isMoving = ["walking", "running"].includes(animationName);

        return {
            success: true,
            animation: animationName
        };
    }

    setExpression(characterId, expression) {
        const character = this.characters.get(characterId);

        if (!character) {
            return { success: false, message: "Character not found." };
        }

        if (!this.availableExpressions.includes(expression)) {
            return { success: false, message: "Unknown expression." };
        }

        character.currentExpression = expression;

        return { success: true, expression };
    }

    setAction(characterId, actionName) {
        const character = this.characters.get(characterId);

        if (!character) {
            return { success: false, message: "Character not found." };
        }

        character.currentAction = actionName;

        return { success: true, action: actionName };
    }

    stopAnimation(characterId) {
        const character = this.characters.get(characterId);

        if (!character) return false;

        Object.values(character.animations).forEach(action => {
            action.stop();
        });

        character.currentAnimation = "idle";
        character.isMoving = false;

        return true;
    }

    pauseCharacter(characterId) {
        const character = this.characters.get(characterId);

        if (!character) return false;

        if (character.mixer) {
            character.mixer.timeScale = 0;
        }

        character.isPaused = true;
        return true;
    }

    resumeCharacter(characterId) {
        const character = this.characters.get(characterId);

        if (!character) return false;

        if (character.mixer) {
            character.mixer.timeScale = 1;
        }

        character.isPaused = false;
        return true;
    }

    update(deltaTime) {
        this.characters.forEach(character => {
            if (character.mixer && !character.isPaused) {
                character.mixer.update(deltaTime);
            }
        });
    }

    getCharacterState(characterId) {
        const character = this.characters.get(characterId);

        if (!character) return null;

        return {
            id: character.id,
            animation: character.currentAnimation,
            expression: character.currentExpression,
            action: character.currentAction,
            isMoving: character.isMoving,
            isPaused: character.isPaused
        };
    }

    removeCharacter(characterId) {
        const character = this.characters.get(characterId);

        if (!character) return false;

        if (character.mixer) {
            character.mixer.stopAllAction();
            character.mixer.uncacheRoot(character.model);
        }

        this.characters.delete(characterId);
        return true;
    }
}

window.CharacterAnimationSystem = CharacterAnimationSystem;
