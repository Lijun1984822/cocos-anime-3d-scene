import { _decorator, Component, Node, Vec3, input, Input, KeyCode, EventKeyboard, math } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('CharacterController')
export class CharacterController extends Component {

    @property
    moveSpeed: number = 6;

    @property
    jumpForce: number = 10;

    @property
    gravity: number = 25;

    @property
    rotationSpeed: number = 10;

    private _velocity: Vec3 = new Vec3(0, 0, 0);
    private _inputDir: Vec3 = new Vec3(0, 0, 0);
    private _isGrounded: boolean = true;
    private _keys: Set<number> = new Set();

    private static readonly GROUND_Y = 0;

    onLoad() {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    private onKeyDown(event: EventKeyboard) {
        this._keys.add(event.keyCode);
    }

    private onKeyUp(event: EventKeyboard) {
        this._keys.delete(event.keyCode);
    }

    update(dt: number) {
        this.handleInput();
        this.applyGravity(dt);
        this.applyMovement(dt);
        this.handleRotation(dt);
        this.clampToGround();
    }

    private handleInput() {
        this._inputDir.set(0, 0, 0);

        if (this._keys.has(KeyCode.KEY_W) || this._keys.has(KeyCode.ARROW_UP)) {
            this._inputDir.z -= 1;
        }
        if (this._keys.has(KeyCode.KEY_S) || this._keys.has(KeyCode.ARROW_DOWN)) {
            this._inputDir.z += 1;
        }
        if (this._keys.has(KeyCode.KEY_A) || this._keys.has(KeyCode.ARROW_LEFT)) {
            this._inputDir.x -= 1;
        }
        if (this._keys.has(KeyCode.KEY_D) || this._keys.has(KeyCode.ARROW_RIGHT)) {
            this._inputDir.x += 1;
        }

        // Normalize diagonal movement
        if (this._inputDir.length() > 0) {
            this._inputDir.normalize();
        }

        // Jump
        if ((this._keys.has(KeyCode.SPACE)) && this._isGrounded) {
            this._velocity.y = this.jumpForce;
            this._isGrounded = false;
        }
    }

    private applyGravity(dt: number) {
        if (!this._isGrounded) {
            this._velocity.y -= this.gravity * dt;
        }
    }

    private applyMovement(dt: number) {
        const pos = this.node.position.clone();

        // Horizontal movement
        pos.x += this._inputDir.x * this.moveSpeed * dt;
        pos.z += this._inputDir.z * this.moveSpeed * dt;

        // Vertical movement
        pos.y += this._velocity.y * dt;

        // Clamp to world bounds
        pos.x = math.clamp(pos.x, -48, 48);
        pos.z = math.clamp(pos.z, -48, 48);

        this.node.setPosition(pos);
    }

    private handleRotation(dt: number) {
        if (this._inputDir.length() < 0.01) return;

        const targetAngle = Math.atan2(this._inputDir.x, this._inputDir.z) * (180 / Math.PI);
        const currentEuler = new Vec3();
        this.node.eulerAngles.clone();
        Vec3.copy(currentEuler, this.node.eulerAngles);

        // Smooth rotation
        let angleDiff = targetAngle - currentEuler.y;
        while (angleDiff > 180) angleDiff -= 360;
        while (angleDiff < -180) angleDiff += 360;

        currentEuler.y += angleDiff * Math.min(1, this.rotationSpeed * dt);
        this.node.setRotationFromEuler(currentEuler);
    }

    private clampToGround() {
        const pos = this.node.position;
        if (pos.y <= CharacterController.GROUND_Y) {
            this.node.setPosition(pos.x, CharacterController.GROUND_Y, pos.z);
            this._velocity.y = 0;
            this._isGrounded = true;
        }
    }
}
