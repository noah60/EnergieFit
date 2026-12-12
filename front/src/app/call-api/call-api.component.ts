import { Component } from '@angular/core';
import {UserService} from "../service/user.service";

@Component({
  selector: 'app-call-api',
  templateUrl: './call-api.component.html',
  styleUrls: ['./call-api.component.css']
})
export class CallApiComponent {
  users : any;

  constructor(private userService : UserService) { }

  ngOnInit(){

    let userData = this.userService.getUsers();
    userData.subscribe(res  => {
      this.users = res;
    })
  }
}
